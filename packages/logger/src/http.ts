import { randomUUID } from "node:crypto"
import { pinoHttp, type Options } from "pino-http"

export function createHttpLogger({ logger }: Options) {
  return pinoHttp({
    logger,

    genReqId(req) {
      const requestId = req.headers["x-request-id"]

      if (
        typeof requestId === "string" &&
        /^[a-zA-Z0-9]{1,64}$/.test(requestId)
      ) {
        return requestId
      }

      return randomUUID()
    },

    customLogLevel(_req, res, err) {
      if (err || res.statusCode >= 500) return "error"
      if (res.statusCode >= 400) return "warn"

      return "info"
    },

    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          remoteAddress: req.remoteAddress,
        }
      },

      res(res) {
        return {
          statusCode: res.statusCode,
        }
      },
    },
  })
}
