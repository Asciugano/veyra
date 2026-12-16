import { db, user } from "@workspace/db-auth"
import { eq } from "drizzle-orm"
import type { NewUser } from "@workspace/types"
import type { Request, Response } from "express"

import { UserService } from "../services/user.service.ts"
import { UserRepository } from "../repositories/user.repository.ts"

export async function getUsers(req: Request, res: Response) {
  const users = await UserService.getAllUsers()
  return res.json(users)
}

export async function updateUserRole(
  req: Request<{ id: string }>,
  res: Response
) {
  const { role } = req.body
  const { id } = req.params
  const updated = await UserService.updateUserRole(id, role)

  if (!updated)
    return res
      .status(404)
      .json({ message: "Unable to update the requested user" })

  return res.json({ user: updated })
}

export async function deleteUser(req: Request<{ id: string }>, res: Response) {
  await UserRepository.delete(req.params.id)

  return res.status(204).send()
}

export async function getUserById(req: Request<{ id: string }>, res: Response) {
  const find = await UserService.getUserById(req.params.id)

  if (!find)
    return res
      .status(404)
      .json({ message: "Unable to find the requested user" })

  return res.json({ user: find })
}

export async function updateUser(req: Request<{ id: string }>, res: Response) {
  const data: NewUser = req.body

  const updated = await UserService.updateUser(req.params.id, data)

  if (!updated)
    return res
      .status(404)
      .json({ message: "Unable to update the requested user" })

  return res.json({ user: updated })
}
