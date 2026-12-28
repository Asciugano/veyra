import { Router } from "express"
import {
  createMeeting,
  deleteMeeting,
  getAllMeetings,
  getMeetingById,
  updateMeeting,
} from "../controllers/meetings.controller.ts"
import { requiredAuth, requireRole } from "../middlewares/auth.middleware.ts"
import { UserRole } from "@workspace/types"
import PartecipantsRoutes from "./partecipants.route.ts"
import { meetingInvitationRoutes } from "./invitation.route.ts"

const router: Router = Router()

// INFO: ADMIN routes
router.get("/", requiredAuth, requireRole(UserRole.ADMIN), getAllMeetings)

// INFO: Authed routes
router.get("/:id", requiredAuth, getMeetingById)
router.post("/", requiredAuth, createMeeting)
router.patch("/:id", requiredAuth, updateMeeting)
router.delete("/:id", requiredAuth, deleteMeeting)

router.use("/:meetingId/partecipants", PartecipantsRoutes)
router.use("/:meetingId/invitation", meetingInvitationRoutes)

export default router
