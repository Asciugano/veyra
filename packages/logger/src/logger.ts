import pino from "pino"

export interface LoggerOptions {
  service: string
}

export function createLogger({ service }: LoggerOptions) {
  return pino({
    name: service,

    level: process.env["LOG_LEVEL"] ?? "info",
    timestamp: pino.stdTimeFunctions.isoTime,

    formatters: {
      level(label) {
        return { level: label }
      },
    },

    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "res.headers.set-cookie",
        "*.password",
        "*.token",
        "*.accessToken",
        "*.refreshToken",
      ],
      censor: "[REDACTED]",
    },
  })
}
