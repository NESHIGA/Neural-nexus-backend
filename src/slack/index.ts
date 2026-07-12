import { getSlackApp } from "./app";
import { registerEvents } from "./events";

export { getSlackApp, getReceiver, getExpressApp } from "./app";
export { registerEvents } from "./events";

export function initializeSlack(): ReturnType<typeof getSlackApp> {
  const app = getSlackApp();
  registerEvents(app);
  return app;
}
