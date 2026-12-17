import { Router } from "express"
import { requireAuth, requireRole } from "../middlewares/auth.middleware.ts"
import { UserRole } from "@workspace/types"
import {
  deleteMe,
  deleteUser,
  getMe,
  getUserById,
  getUsers,
  updateMe,
  updateUser,
  updateUserRole,
} from "../controllers/users.controller.ts"

const router: Router = Router()

// INFO: only admin
router.get("/", requireAuth, requireRole(UserRole.ADMIN), getUsers)
router.put(
  "/:id/role",
  requireAuth,
  requireRole(UserRole.ADMIN),
  updateUserRole
)

// INFO: personal routes
router.get("/me", requireAuth, getMe)
router.patch("/me", requireAuth, updateMe)
router.delete("/me", requireAuth, deleteMe)

// INFO: only admin
router.patch("/:id", requireAuth, requireRole(UserRole.ADMIN), updateUser)
router.delete("/:id", requireAuth, requireRole(UserRole.ADMIN), deleteUser)

// INFO: routes on public users
router.get("/:id", getUserById)

export default router
