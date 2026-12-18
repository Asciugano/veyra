import { createLogger } from "@workspace/logger"
import { app } from "./app.js"

const PORT = process.env["PORT"] ?? 8002

const logger = createLogger({ service: "meeting-service" })

app.listen(PORT, () => {
  logger.info(`meeting-service is listening on port ${PORT}`)
})
