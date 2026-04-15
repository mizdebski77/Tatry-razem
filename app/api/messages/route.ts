import { createNotification } from "@/lib/notifications"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

async function verifyTripAccess(userId: string, tripId: string) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } })
  if (!trip) return false
  if (trip.organizerId === userId) return true
  const participation = await prisma.participation.findUnique({
    where: { userId_tripId: { userId, tripId } },
  })
  return participation?.status === "ACCEPTED"
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const tripId = new URL(req.url).searchParams.get("tripId")
  if (!tripId) return NextResponse.json({ error: "tripId required" }, { status: 400 })

  const hasAccess = await verifyTripAccess(session.user.id, tripId)
  if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const messages = await prisma.message.findMany({
    where: { tripId },
    include: { user: { select: { id: true, name: true, image: true } } },
    orderBy: { sentAt: "asc" },
    take: 100,
  })

  return NextResponse.json(messages)
}

const postSchema = z.object({
  tripId: z.string(),
  content: z.string().min(1).max(1000),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { tripId, content } = postSchema.parse(body)

  const hasAccess = await verifyTripAccess(session.user.id, tripId)
  if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const message = await prisma.message.create({
    data: { tripId, userId: session.user.id, content },
    include: { user: { select: { id: true, name: true, image: true } } },
  })

  // Notify other accepted participants
  try {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        participations: {
          where: { status: "ACCEPTED", NOT: { userId: session.user.id } },
          select: { userId: true },
        },
        organizer: { select: { id: true, name: true } },
      },
    })
    if (trip) {
      const recipientIds = trip.participations.map((p: { userId: string }) => p.userId)
      // Also notify organizer if they are not the sender
      if (trip.organizerId !== session.user.id) {
        recipientIds.push(trip.organizerId)
      }
      const uniqueIds = [...new Set(recipientIds)]
      await Promise.all(
        uniqueIds.map((uid: string) =>
          createNotification({
            userId: uid,
            type: "NEW_MESSAGE",
            title: `Nowa wiadomość`,
            body: `${message.user?.name ?? "Ktoś"} napisał(a) w "${trip.name}"`,
            href: `/trips/${tripId}/chat`,
          })
        )
      )
    }
  } catch {}

  return NextResponse.json(message, { status: 201 })
}
