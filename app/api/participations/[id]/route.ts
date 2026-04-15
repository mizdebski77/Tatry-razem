import { createNotification } from "@/lib/notifications"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const actionSchema = z.object({ action: z.enum(["accept", "reject"]) })

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { action } = actionSchema.parse(body)

  const participation = await prisma.participation.findUnique({
    where: { id: params.id },
    include: { trip: true },
  })
  if (!participation) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (participation.trip.organizerId !== session.user.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const updated = await prisma.participation.update({
    where: { id: params.id },
    data: {
      status: action === "accept" ? "ACCEPTED" : "REJECTED",
      acceptedAt: action === "accept" ? new Date() : null,
    },
    include: { user: { select: { id: true, name: true, image: true } } },
  })

  // Notify participant
  await createNotification({
    userId: participation.userId,
    type: action === "accept" ? "REQUEST_ACCEPTED" : "REQUEST_REJECTED",
    title: action === "accept" ? "Prośba zaakceptowana! 🎉" : "Prośba odrzucona",
    body: action === "accept"
      ? `Możesz dołączyć do wycieczki "${participation.trip.name}"`
      : `Twoja prośba do wycieczki "${participation.trip.name}" została odrzucona`,
    href: `/trips/${participation.tripId}`,
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const participation = await prisma.participation.findUnique({
    where: { id: params.id },
    include: { trip: true },
  })
  if (!participation) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const isOwner = participation.userId === session.user.id
  const isOrganizer = participation.trip.organizerId === session.user.id
  if (!isOwner && !isOrganizer) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  await prisma.participation.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
