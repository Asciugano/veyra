import express, { type Express } from "express"
import cors from "cors"

import { ErrorHandler } from "./middlewares/error-handler.ts"
import { createHttpLogger, createLogger } from "@workspace/logger"
import { getAllowedOrigins } from "./config/cors.ts"
import proxyRoutes from "./routes/routes.route.ts"

const app: Express = express()

const logger = createLogger({ service: "gateway" })

app.use(
  cors({
    origin: getAllowedOrigins(),
    credentials: true,
  })
)

app.use(createHttpLogger({ logger }))

app.use("/api", proxyRoutes)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  })
})

app.use(ErrorHandler)

export { app }
