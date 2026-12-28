import { Router } from "express"
import {
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole,
} from "../middlewares/auth.middleware.ts"

import {
  acceptInvitation,
  createInvitation,
  declineInvitation,
  deleteInvitation,
  getAllInvitation,
  getInvitationById,
  getUserInvitations,
  updateInvitation,
} from "../controllers/invitation.controller.ts"

const meetingInvitationRoutes: Router = Router({
  mergeParams: true,
})

meetingInvitationRoutes.get(
  "/",
  requiredAuth,
  requirePartecipant,
  getAllInvitation
)

meetingInvitationRoutes.post(
  "/",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  createInvitation
)

meetingInvitationRoutes.patch(
  "/:id",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  updateInvitation
)

meetingInvitationRoutes.delete(
  "/:id",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  deleteInvitation
)

const invitationRoutes: Router = Router()

invitationRoutes.get("/", requiredAuth, getUserInvitations)

invitationRoutes.get("/:id", requiredAuth, getInvitationById)

invitationRoutes.post("/:id/accept", requiredAuth, acceptInvitation)

invitationRoutes.post("/:id/decline", requiredAuth, declineInvitation)

export { meetingInvitationRoutes, invitationRoutes }
