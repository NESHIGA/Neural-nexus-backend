import { Router } from "express";
import axios from "axios";
import { generateToken } from "../auth/jwt";

const router = Router();

/**
 * Redirect user to Slack OAuth page
 */
router.get("/slack/install", (_req, res) => {
  const clientId = process.env.SLACK_CLIENT_ID;
  const redirectUri = process.env.SLACK_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    return res.status(500).send("Slack OAuth configuration missing");
  }

  console.log("CLIENT ID:", clientId);

  const scopes = [
    "app_mentions:read",
    "chat:write",
    "commands",
    "channels:history",
    "users:read",
    "team:read",
    // Optional
    // "users:read.email"
  ].join(",");

  const slackOAuthUrl =
    `https://slack.com/oauth/v2/authorize` +
    `?client_id=${clientId}` +
    `&scope=${encodeURIComponent(scopes)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}`;

  return res.redirect(slackOAuthUrl);
});

/**
 * Slack OAuth Callback
 */
router.get("/slack/oauth/callback", async (req, res) => {
  try {
    const code = req.query.code as string;

    if (!code) {
      return res.status(400).send("OAuth code missing");
    }

    // Exchange authorization code for access token
    const response = await axios.post(
      "https://slack.com/api/oauth.v2.access",
      null,
      {
        params: {
          client_id: process.env.SLACK_CLIENT_ID,
          client_secret: process.env.SLACK_CLIENT_SECRET,
          code,
          redirect_uri: process.env.SLACK_REDIRECT_URI,
        },
      }
    );

    const data = response.data;

    if (!data.ok) {
      console.error("Slack OAuth Error:", data);
      return res.status(400).send(data.error || "Slack OAuth Failed");
    }

    console.log("=================================");
    console.log("Slack Installation Successful ✅");
    console.log("Workspace :", data.team?.name);
    console.log("Workspace ID :", data.team?.id);
    console.log("Bot User ID :", data.bot_user_id);
    console.log("=================================");

    console.log("OAuth Response:", data);

    // Fetch logged in Slack user
    const userResponse = await axios.get(
      "https://slack.com/api/users.info",
      {
        headers: {
          Authorization: `Bearer ${data.access_token}`,
        },
        params: {
          user: data.authed_user.id,
        },
      }
    );

    if (!userResponse.data.ok) {
      console.error(userResponse.data);
      return res.status(400).send("Unable to fetch Slack user");
    }

    const slackUser = userResponse.data.user;

    console.log("=================================");
    console.log("Slack User Details");
    console.log("User ID :", slackUser.id);
    console.log("Username :", slackUser.name);
    console.log("Real Name :", slackUser.real_name);
    console.log("Display Name :", slackUser.profile.display_name);
    console.log("First Name :", slackUser.profile.first_name);
    console.log("Last Name :", slackUser.profile.last_name);
    console.log("Email :", slackUser.profile.email || "Not Available");
    console.log("Team ID :", slackUser.team_id);
    console.log("Profile Image :", slackUser.profile.image_192);
    console.log("=================================");

    // Generate JWT
    const token = generateToken(slackUser);

    console.log("=================================");
    console.log("JWT Generated Successfully");
    console.log(token);
    console.log("=================================");

    // Redirect frontend
    return res.redirect(
      `http://localhost:8080/dashboard?token=${token}`
    );

  } catch (error: any) {
    console.error(
      "OAuth Error:",
      error.response?.data || error.message
    );

    return res.status(500).send("OAuth Server Error");
  }
});

export default router;