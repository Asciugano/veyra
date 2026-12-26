import { createProxyMiddleware } from "http-proxy-middleware"

const AUTH_SERVICE_URL = process.env["AUTH_SERVICE_URL"]

if (!AUTH_SERVICE_URL) throw new Error("AUTH_SERVICE_URL is not configured")

export const authProxy = createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
  proxyTimeout: 5000,
  timeout: 10000,

  pathRewrite: (path) => `/api/auth/${path.replace(/^\/+/, "")}`,
})
