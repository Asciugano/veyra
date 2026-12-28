import type { NextFunction, Request, Response } from "express"
import { verifyToken, requireRole as jwtRequireRole } from "@workspace/jwt"
import type { MeetingPartecipantRoleType, UserRoleType } from "@workspace/types"
import { PartecipantsRepository } from "../repositories/partecipants.repository.ts"

export async function requiredAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.auth || !req.auth.authToken) {
    res.status(401).json({ message: "Please sign in" })
    return
  }

  try {
    req.auth = await verifyToken(req.auth.authToken)

    next()
  } catch {
    res.status(401).json({ message: "Invalid token" })
    return
  }
}

export function requireRole(...allowedRoles: UserRoleType[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!jwtRequireRole(req.auth, ...allowedRoles)) {
      return res.status(403).json({
        message: "You don't have permission to perform this action",
      })
    }

    return next()
  }
}

export async function requirePartecipant(
  req: Request<{ meetingId: string }>,
  res: Response,
  next: NextFunction
) {
  const { meetingId } = req.params

  const partecipant = await PartecipantsRepository.getById(
    meetingId,
    req.auth?.userId!
  )

  if (!partecipant)
    return res.status(403).json({
      message: "You are not a participant of this meeting",
    })

  req.partecipant = {
    partecipantId: partecipant.id,
    partecipantRole: partecipant.role,
  }

  return next()
}

export function requirePartecipantRole(
  ...allowedRoles: MeetingPartecipantRoleType[]
) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.partecipant?.partecipantId) {
      return res.status(403).json({
        message: "Meeting partecipation required",
      })
    }

    if (!allowedRoles.includes(req.partecipant.partecipantRole)) {
      return res.status(403).json({
        message: "Insufficent meeting permission",
      })
    }

    return next()
  }
}
