import { updateProfileSchema } from "@workspace/types"
import type { Request, Response } from "express"

import { UserService } from "../services/user.service.ts"
import { UserRepository } from "../repositories/user.repository.ts"

export async function getUsers(_req: Request, res: Response) {
  const users = await UserService.getAllUsers()
  return res.json(users)
}

export async function updateUserRole(
  req: Request<{ id: string }>,
  res: Response
) {
  const { role } = req.body
  const { id } = req.params
  const user = await UserService.updateUserRole(id, role)

  if (!user)
    return res
      .status(404)
      .json({ message: "Unable to update the requested user" })

  return res.json(user)
}

export async function deleteUser(req: Request<{ id: string }>, res: Response) {
  const deleted = await UserRepository.delete(req.params.id)
  if (!deleted)
    return res.status(404).json({ message: "Impossible to delete this user" })

  return res.status(204).send()
}

export async function getMe(req: Request, res: Response) {
  const user = await UserService.getUserById(req.auth?.userId!)

  if (!user)
    return res.status(404).json({ message: "Unable to retrive your data" })

  return res.json(user)
}

export async function deleteMe(req: Request, res: Response) {
  const deleted = await UserRepository.delete(req.auth?.userId!)
  if (!deleted)
    return res.status(404).json({ message: "Impossible to delete this user" })
  return res.status(204).send()
}

export async function updateMe(req: Request, res: Response) {
  const validation = updateProfileSchema.safeParse(req.body)

  if (!validation.success)
    return res
      .status(400)
      .json({ message: "Invalid data", errors: validation.error.issues })

  const data = validation.data
  const user = await UserRepository.update(req.auth?.userId!, data)

  if (!user)
    return res
      .status(404)
      .json({ message: "Unable to update the requested user" })

  return res.json(user)
}

export async function getUserById(req: Request<{ id: string }>, res: Response) {
  let user = null
  if (req.auth?.userRole === "ADMIN")
    user = await UserService.getFullUserById(req.params.id)
  else user = await UserService.getUserById(req.params.id)

  if (!user)
    return res
      .status(404)
      .json({ message: "Unable to find the requested user" })

  return res.json(user)
}

export async function updateUser(req: Request<{ id: string }>, res: Response) {
  const validation = updateProfileSchema.safeParse(req.body)

  if (!validation.success)
    return res
      .status(400)
      .json({ message: "Invalid data", errors: validation.error.issues })

  const data = validation.data

  const user = await UserService.updateUser(req.params.id, data)

  if (!user)
    return res
      .status(404)
      .json({ message: "Unable to update the requested user" })

  return res.json(user)
}
