import { App } from "@slack/bolt";
import { handleAppMention } from "./eventHandlers/appMention";
import { handleMessage } from "./eventHandlers/message";
import { logger } from "../utils/logger";

export function registerEvents(app: App): void {
  app.event("app_mention", handleAppMention);
  app.event("message", handleMessage);
  logger.info("Slack event handlers registered");
}
