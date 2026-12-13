import { createLogger } from "@workspace/logger"
import { app } from "./app.js"

const PORT = process.env["PORT"] ?? 8001

const logger = createLogger({ service: "auth-service" })

app.listen(PORT, () => {
  logger.info(`Auth-service is listening on port ${PORT}`)
})
