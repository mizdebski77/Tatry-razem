import { createNotification } from "@/lib/notifications"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const joinSchema = z.object({ tripId: z.string() })

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { tripId } = joinSchema.parse(body)

  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { _count: { select: { participations: { where: { status: "ACCEPTED" } } } } },
  })
  if (!trip) return NextResponse.json({ error: "Trip not found" }, { status: 404 })
  if (trip.organizerId === session.user.id)
    return NextResponse.json({ error: "You are the organizer" }, { status: 400 })
  if (trip._count.participations >= trip.maxParticipants)
    return NextResponse.json({ error: "Trip is full" }, { status: 400 })

  const existing = await prisma.participation.findUnique({
    where: { userId_tripId: { userId: session.user.id, tripId } },
  })
  if (existing) return NextResponse.json({ error: "Already requested" }, { status: 400 })

  const participation = await prisma.participation.create({
    data: { userId: session.user.id, tripId, status: "PENDING" },
    include: { user: { select: { id: true, name: true, image: true } } },
  })

  // Notify organizer
  await createNotification({
    userId: trip.organizerId,
    type: "JOIN_REQUEST",
    title: "Nowa prośba dołączenia",
    body: `Ktoś chce dołączyć do wycieczki "${trip.name}"`,
    href: `/trips/${tripId}`,
  })

  return NextResponse.json(participation, { status: 201 })
}
