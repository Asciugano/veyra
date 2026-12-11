import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express"
import { toNodeHandler } from "better-auth/node"
import cors from "cors"
import { auth } from "./lib/auth.js"

const app: Express = express()

app.use(
  cors({
    origin: [
      process.env["GATEWAY_URL"] ??
        (process.env["NODE_ENV"] === "development" && "http://localhost:8000"),
    ],
    credentials: true,
  })
)

app.all("/api/auth/*splat", (_req, _res, next) => {
  Promise.resolve(toNodeHandler(auth)).catch(next)
})

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  // TODO: logger
  console.error({ err }, "Unhandled request error")

  res.status(err.status || 500).json({
    message: err instanceof Error ? err.message : "Internal Server Error",
  })
})

app.use(express.json())

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  })
})

export { app }
