import { Router } from "express"
import { authProxy } from "../config/proxies/auth.proxy.ts"
import { meetingProxy } from "../config/proxies/meeting.proxy.ts"

const router: Router = Router()

router.use("/auth", authProxy)
router.use("/meetings", meetingProxy)

export default router
