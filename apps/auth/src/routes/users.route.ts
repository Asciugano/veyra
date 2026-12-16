import { Router } from "express"
import { requireAuth, requireRole } from "../middlewares/auth.middleware.ts"
import { UserRole } from "@workspace/types"
import {
  deleteUser,
  getUserById,
  getUsers,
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
router.delete("/:id", requireAuth, requireRole(UserRole.ADMIN), deleteUser)

// INFO: personal routes
// FIX: Correggere anche nei controller
router.get("/me", requireAuth, getUserById)
router.patch("/me", requireAuth, updateUser)
router.delete("/me", requireAuth, deleteUser)

// INFO: routes on public users
router.get("/:id", getUserById)

export default router
