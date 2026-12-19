import { Router } from "express"
import {
  createMeeting,
  deleteMeeting,
  getAllMeetings,
  getMeetingById,
  updateMeeting,
} from "../controllers/meetings.controller.ts"

const router: Router = Router()

// INFO: ADMIN routes
router.get("/", getAllMeetings)

// TODO: implement middleware for authentication
router.get("/:id", getMeetingById)
router.post("/", createMeeting)
router.patch("/:id", updateMeeting)
router.delete("/:id", deleteMeeting)

export default router
