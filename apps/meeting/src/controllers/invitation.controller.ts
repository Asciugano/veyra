import type { Response, Request } from "express"
import { InvitationService } from "../services/invitation.service.ts"
import { InvitationRepository } from "../repositories/invitation.repository.ts"
import {
  createInvitationSchema,
  updateInvitationSchema,
} from "@workspace/types"

const service = new InvitationService(InvitationRepository)

export async function getAllInvitation(
  req: Request<{ meetingId: string }>,
  res: Response
) {
  const invitations = await service.getAllMeetingInvitation(
    req.params.meetingId
  )

  return res.json(invitations)
}

export async function getInvitationById(
  req: Request<{ id: string }>,
  res: Response
) {
  const invitation = await service.getInvitationById(req.params.id)

  if (!invitation)
    return res
      .status(404)
      .json({ message: "Unable to find the requested Invitation" })

  return res.json(invitation)
}

export async function createInvitation(
  req: Request<{ meetingId: string }>,
  res: Response
) {
  const validation = createInvitationSchema.safeParse(req.body)

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid data",
      errors: validation.error.issues,
    })

  const invitation = await service.createInvitation(
    req.params.meetingId,
    req.auth?.userId!,
    validation.data
  )

  if (!invitation)
    return res.status(404).json({
      message: "Unable to create this invitation",
    })

  return res.status(201).json(invitation)
}

export async function updateInvitation(
  req: Request<{ meetingId: string; id: string }>,
  res: Response
) {
  const validation = updateInvitationSchema.safeParse(req.body)

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid data",
      errors: validation.error.issues,
    })

  const invitation = await service.updateInvitation(
    req.params.id,
    validation.data
  )

  if (!invitation)
    return res.status(404).json({
      message: "Unable to update this invitation",
    })

  return res.json(invitation)
}

export async function deleteInvitation(
  req: Request<{ meetingId: string; id: string }>,
  res: Response
) {
  if (!(await service.deleteInvitation(req.params.id)))
    return res.status(404).json({ message: "Unable to delete this invitation" })

  return res.status(204).send()
}

export async function getUserInvitations(req: Request, res: Response) {
  const invitations = await service.getInvitationsByUser(req.auth?.userId!)

  return res.json(invitations)
}

export async function acceptInvitation(
  req: Request<{ id: string }>,
  res: Response
) {
  if (!(await service.acceptInvitation(req.params.id)))
    return res.status(404).json({ message: "Unable to accept this invitation" })

  return res.json({
    status: "OK",
  })
}

export async function declineInvitation(
  req: Request<{ id: string }>,
  res: Response
) {
  if (!(await service.declineInvitation(req.params.id)))
    return res
      .status(404)
      .json({ message: "Unable to decline this invitation" })

  return res.json({
    status: "OK",
  })
}
