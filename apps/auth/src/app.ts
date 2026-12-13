import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express"
import { toNodeHandler } from "better-auth/node"
import cors from "cors"

import { auth } from "./lib/auth.js"
import { createHttpLogger, createLogger } from "@workspace/logger"

const app: Express = express()

const logger = createLogger({ service: "auth-service" })

app.use(
  cors({
    origin: [
      process.env["GATEWAY_URL"] ??
        (process.env["NODE_ENV"] === "development"
          ? "http://localhost:8000"
          : ""),
    ].filter(Boolean),
    credentials: true,
  })
)

app.use(createHttpLogger({ logger }))

app.all("/api/auth/*splat", toNodeHandler(auth))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  })
})

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  req.log.error({ err }, "Unhandled request error")

  const status =
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof err.status === "number"
      ? err.status
      : 500

  res.status(status).json({
    message: err instanceof Error ? err.message : "Internal Server Error",
  })
})

export { app }
