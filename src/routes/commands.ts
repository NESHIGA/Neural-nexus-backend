import { Router } from "express";

const router = Router();

router.post("/slack/commands", (req, res) => {
  const text = req.body.text;
  const user = req.body.user_name;

  console.log("Slash Command Received");
  console.log("User:", user);
  console.log("Text:", text);

  res.json({
    response_type: "in_channel",
    text: `Hello ${user}! You asked: ${text}`
  });
});

export default router;