type LogLevel = "info" | "warn" | "error" | "debug";

const formatMessage = (level: LogLevel, message: string, data?: unknown): string => {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  if (data !== undefined) {
    return `${prefix} ${message} ${JSON.stringify(data, null, 2)}`;
  }
  return `${prefix} ${message}`;
};

export const logger = {
  info: (message: string, data?: unknown): void => {
    console.log(formatMessage("info", message, data));
  },

  warn: (message: string, data?: unknown): void => {
    console.warn(formatMessage("warn", message, data));
  },

  error: (message: string, data?: unknown): void => {
    console.error(formatMessage("error", message, data));
  },

  debug: (message: string, data?: unknown): void => {
    if (process.env.NODE_ENV === "development") {
      console.debug(formatMessage("debug", message, data));
    }
  },
};
