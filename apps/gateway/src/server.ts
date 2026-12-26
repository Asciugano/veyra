import { createLogger } from "@workspace/logger"
import { app } from "./app.js"

const PORT = process.env["PORT"] ?? 8000

const logger = createLogger({ service: "gateway" })

app.listen(PORT, () => {
  logger.info(`Gateway is listening on port ${PORT}`)
})
