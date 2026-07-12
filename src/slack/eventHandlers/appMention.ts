import { SlackEventMiddlewareArgs, AllMiddlewareArgs } from "@slack/bolt";
import { logger } from "../../utils/logger";
import { askGroq } from "../../services/groq";

export const threadHistory = new Map<string, string[]>();

export async function handleAppMention(
  args: SlackEventMiddlewareArgs<"app_mention"> & AllMiddlewareArgs
): Promise<void> {
  const { event, client } = args;

  try {
    logger.info("Received app_mention event", {
      user: event.user,
      channel: event.channel,
      ts: event.ts,
      thread_ts: event.thread_ts,
    });

    const text = event.text || "";
    const threadTs = event.thread_ts || event.ts;
    const userPrompt = text.replace(/<@[^>]+>/g, "").trim();

    console.log("USER PROMPT:", userPrompt);

    if (threadTs && !threadHistory.has(threadTs)) {
      threadHistory.set(threadTs, []);
    }

    if (threadTs) {
      threadHistory.get(threadTs)!.push(text);
    }

    const replyText = await askGroq(userPrompt);

    await client.chat.postMessage({
      channel: event.channel,
      text: replyText,
      thread_ts: threadTs,
    });

    logger.info("Replied to app_mention event", {
      channel: event.channel,
      thread_ts: threadTs,
    });

  } catch (error: any) {
    console.error("FULL ERROR:", error);

    if (error?.stack) {
      console.error(error.stack);
    }

    logger.error("Error handling app_mention event", error);
    throw error;
  }
}