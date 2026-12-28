import { Router } from "express"
import {
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole,
} from "../middlewares/auth.middleware.ts"
import {
  addPartecipant,
  getPartecipantById,
  getPartecipants,
  removePartecipant,
  updatePartecipantRole,
  updatePartecipantStatus,
} from "../controllers/partecipants.controller.ts"

const router: Router = Router()

router.get("/", requiredAuth, requirePartecipant, getPartecipants)
router.get(
  "/:userId",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  getPartecipantById
)

router.post(
  "/",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  addPartecipant
)

router.delete(
  "/:userId",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  removePartecipant
)

router.patch(
  "/:userId/role",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  updatePartecipantRole
)

router.patch(
  "/:userId/status",
  requiredAuth,
  requirePartecipant,
  requirePartecipantRole("HOST", "CO_HOST"),
  updatePartecipantStatus
)

export default router
