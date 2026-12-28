import type { Request, Response } from "express"
import { PartecipantsService } from "../services/partecipants.service.ts"
import { PartecipantsRepository } from "../repositories/partecipants.repository.ts"
import { createMeetingPartecipantSchema } from "@workspace/types"

const service = new PartecipantsService(PartecipantsRepository)

export async function getPartecipantById(
  req: Request<{
    meetingId: string
    userId: string
  }>,
  res: Response
) {
  const { userId, meetingId } = req.params
  const partecipant = await service.getPartecipantById(meetingId, userId)

  if (!partecipant)
    return res
      .status(404)
      .json({ message: "Unable to retrive the requested partecipants" })

  return res.json(partecipant)
}

export async function getPartecipants(
  req: Request<{
    meetingId: string
  }>,
  res: Response
) {
  const partecipants = await service.getAllPartecipants(req.params.meetingId)

  return res.json(partecipants)
}

export async function addPartecipant(
  req: Request<{
    meetingId: string
  }>,
  res: Response
) {
  const validation = createMeetingPartecipantSchema.safeParse(req.body)

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid Data",
      errors: validation.error.issues,
    })

  const partecipant = await service.addPartecipant(
    req.params.meetingId,
    validation.data
  )

  if (!partecipant)
    return res.status(500).json({
      message: "Unable to add this partecipant",
    })

  return res.status(201).json(partecipant)
}

export async function removePartecipant(
  req: Request<{
    meetingId: string
    userId: string
  }>,
  res: Response
) {
  const { userId, meetingId } = req.params
  if (!(await service.removePartecipant(meetingId, userId)))
    return res
      .status(404)
      .json({ message: "Unable to remove the requested partecipant" })

  return res.status(204).send()
}

export async function updatePartecipantRole(
  req: Request<{
    meetingId: string
    userId: string
  }>,
  res: Response
) {
  const roleValidation = createMeetingPartecipantSchema.shape.role.safeParse(
    req.body
  )

  if (!roleValidation.success || !roleValidation.data)
    return res.status(400).json({
      message: "Invalid role",
      errors: roleValidation.error?.issues,
    })

  const { userId, meetingId } = req.params

  const partecipant = await service.updatePartecipantRole(
    meetingId,
    userId,
    roleValidation.data
  )

  if (!partecipant)
    return res.status(404).json({
      message: "Unable to update the role for the requested partecipant",
    })

  return res.json(partecipant)
}

export async function updatePartecipantStatus(
  req: Request<{
    meetingId: string
    userId: string
  }>,
  res: Response
) {
  const statusValidation =
    createMeetingPartecipantSchema.shape.status.safeParse(req.body)

  if (!statusValidation.success || !statusValidation.data)
    return res.status(400).json({
      message: "Invalid status",
      errors: statusValidation.error?.issues,
    })

  const { userId, meetingId } = req.params

  const partecipant = await service.updatePartecipantStatus(
    meetingId,
    userId,
    statusValidation.data
  )

  if (!partecipant)
    return res.status(404).json({
      message: "Unable to update the status for the requested partecipant",
    })

  return res.json(partecipant)
}
