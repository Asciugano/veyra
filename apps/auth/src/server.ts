import { app } from "./app.js"

const PORT = process.env["PORT"] ?? 8001

app.listen(PORT, () => {
  // TODO: logger
  console.log(`Auth-service is listening on port ${PORT}`)
})
