import express, { type Express } from "express"
import { toNodeHandler } from "better-auth/node"
import cors from "cors"

import { auth } from "./lib/auth.js"
import { ErrorHandler } from "./middlewares/error-handler.ts"
import { createHttpLogger, createLogger } from "@workspace/logger"
import { getAllowedOrigins } from "./config/cors.ts"
import UserRoutes from "./routes/users.route.ts"

const app: Express = express()

const logger = createLogger({ service: "auth-service" })

app.use(
  cors({
    origin: getAllowedOrigins(),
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

app.use("/api/users", UserRoutes)

app.use(ErrorHandler)

export { app }
