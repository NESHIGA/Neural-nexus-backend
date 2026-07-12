import { App, ExpressReceiver } from "@slack/bolt";
import express from "express";
import { config } from "../config";
import { askGroq } from "../services/groq";

const receiver = new ExpressReceiver({
  signingSecret: config.slack.signingSecret,
});

// Body parser for slash commands
receiver.router.use(express.urlencoded({ extended: true }));
receiver.router.use(express.json());

// Slash Command
receiver.router.post("/slack/commands", async (req, res) => {
  try {
    const text = req.body?.text || "";
    const user = req.body?.user_name || "User";

    console.log("Slash Command Received");
    console.log("User:", user);
    console.log("Text:", text);

    if (!text) {
      return res.json({
        response_type: "ephemeral",
        text: "Please enter a question.",
      });
    }

    const aiResponse = await askGroq(text);

    return res.json({
      response_type: "in_channel",
      text: aiResponse,
    });

  } catch (error) {
    console.error("Slash command error:", error);

    return res.json({
      response_type: "ephemeral",
      text: "Something went wrong.",
    });
  }
});


const slackApp = new App({
  token: config.slack.botToken,
  receiver,
});


export function getSlackApp(): App {
  return slackApp;
}


export function getReceiver(): ExpressReceiver {
  return receiver;
}


export function getExpressApp() {
  return receiver.app;
}