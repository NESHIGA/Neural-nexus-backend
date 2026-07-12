import { SlackEventMiddlewareArgs, AllMiddlewareArgs } from "@slack/bolt";
import { GenericMessageEvent } from "@slack/types";
import { logger } from "../../utils/logger";

export const messageHistory = new Map<string, string[]>();

export async function handleMessage(
  args: SlackEventMiddlewareArgs<"message"> & AllMiddlewareArgs
): Promise<void> {
  try {
    const { event } = args;

    if (event.subtype === "bot_message") {
      logger.debug("Ignoring bot_message event");
      return;
    }

    if (event.subtype === "message_changed") {
      logger.debug("Ignoring message_changed event");
      return;
    }

    if (event.subtype === "message_deleted") {
      logger.debug("Ignoring message_deleted event");
      return;
    }

    if (!("user" in event) || !event.user) {
      logger.debug("Ignoring event without user field");
      return;
    }

    const genericEvent = event as GenericMessageEvent;

    const threadTs = genericEvent.thread_ts || genericEvent.ts;

    if (!messageHistory.has(threadTs)) {
      messageHistory.set(threadTs, []);
    }

    messageHistory.get(threadTs)!.push(genericEvent.text || "");

    logger.info("Received valid user message", {
      user: genericEvent.user,
      channel: genericEvent.channel,
      ts: genericEvent.ts,
      thread_ts: genericEvent.thread_ts,
      text: genericEvent.text?.substring(0, 100),
    });
  } catch (error) {
    logger.error("Error handling message event", error);
    throw error;
  }
}
