import type { Request } from "express"
import { createProxyMiddleware } from "http-proxy-middleware"

const MEETING_SERVICE_URL = process.env["MEETING_SERVICE_URL"]

if (!MEETING_SERVICE_URL) {
  throw new Error("MEETING_SERVICE_URL is not configured")
}

export const meetingProxy = createProxyMiddleware({
  target: MEETING_SERVICE_URL,
  changeOrigin: true,
  proxyTimeout: 5000,
  timeout: 10000,

  pathRewrite: (path) => `/api/meetings/${path.replace(/^\/+/, "")}`,
  on: {
    proxyReq: (proxyReq, req) => {
      const expressReq = req as Request
      const token = expressReq.auth!.authToken

      if (token) {
        proxyReq.setHeader("Authorization", `Bearer ${token}`)
      }
    },
  },
})
