import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type Participation = {
  userId: string
  status: string
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)

  const trip = await prisma.trip.findUnique({
    where: { id: params.id },
    include: {
      organizer: { select: { id: true, name: true, image: true } },
      participations: {
        include: { user: { select: { id: true, name: true, image: true } } },
        orderBy: { requestedAt: "asc" },
      },
    },
  })

  if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 })

  let myParticipation = null
  if (session?.user?.id) {
    myParticipation =
      trip.participations.find(
        (p: Participation) => p.userId === session.user!.id
      ) ?? null
  }

  return NextResponse.json({ ...trip, myParticipation })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const trip = await prisma.trip.findUnique({ where: { id: params.id } })
  if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (trip.organizerId !== session.user.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  await prisma.trip.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
