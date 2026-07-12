import dotenv from "dotenv";
import { logger } from "../utils/logger";

dotenv.config();

const botToken = process.env.SLACK_BOT_TOKEN || "";
const signingSecret = process.env.SLACK_SIGNING_SECRET || "";

if (!botToken) {
  logger.error("SLACK_BOT_TOKEN is not set in environment variables");
  process.exit(1);
}

if (!signingSecret) {
  logger.error("SLACK_SIGNING_SECRET is not set in environment variables");
  process.exit(1);
}

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  slack: {
    botToken,
    signingSecret,
  },
} as const;
