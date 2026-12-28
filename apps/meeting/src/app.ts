import express, { type Express } from "express"
import { createLogger, createHttpLogger } from "@workspace/logger"
import cors from "cors"
import { getAllowedOrigins } from "./config/cors.ts"
import { ErrorHandler } from "./middlewares/error-handler.ts"
import MeetingRoutes from "./routes/meetings.routes.ts"
import { invitationRoutes } from "./routes/invitation.route.ts"

const app: Express = express()

const logger = createLogger({ service: "meeting-service" })

app.use(
  cors({
    origin: getAllowedOrigins(),
    credentials: true,
  })
)

app.use(createHttpLogger({ logger }))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get("/api/health", (_req, res) => {
  return res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date(),
  })
})

app.use("/api/meetings", MeetingRoutes)
app.use("/api/invitations", invitationRoutes)

app.use(ErrorHandler)

export { app }
