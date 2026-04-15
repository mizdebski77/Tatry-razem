import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createTripSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().max(1000).optional(),
  routeDetails: z.string().max(2000).optional(),
  tripDate: z.string().datetime(),
  maxParticipants: z.number().int().min(2).max(30),
  difficulty: z.number().int().min(1).max(4),
  pace: z.number().int().min(1).max(4),
  hasCar: z.boolean(),
  fuelSplit: z.boolean(),
  meetingPoint: z.string().max(200).optional(),
  distanceKm: z.number().positive().optional(),
  elevationM: z.number().int().positive().optional(),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const difficulty = searchParams.get("difficulty")
  const pace = searchParams.get("pace")
  const dateFrom = searchParams.get("dateFrom")
  const dateTo = searchParams.get("dateTo")
  const hasCar = searchParams.get("hasCar")
  const page = parseInt(searchParams.get("page") ?? "1")
  const limit = parseInt(searchParams.get("limit") ?? "12")

  const where: Record<string, unknown> = {
    tripDate: { gte: new Date() }, // only future trips by default
  }
  if (difficulty) where.difficulty = parseInt(difficulty)
  if (pace) where.pace = parseInt(pace)
  if (hasCar === "true") where.hasCar = true
  if (dateFrom || dateTo) {
    where.tripDate = {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo) } : {}),
    }
  }

  const [trips, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      include: {
        organizer: { select: { id: true, name: true, image: true } },
        _count: { select: { participations: { where: { status: "ACCEPTED" } } } },
      },
      orderBy: { tripDate: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.trip.count({ where }),
  ])

  return NextResponse.json({ trips, total, page, totalPages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const data = createTripSchema.parse(body)

    const trip = await prisma.trip.create({
      data: {
        ...data,
        tripDate: new Date(data.tripDate),
        organizerId: session.user.id,
      },
      include: {
        organizer: { select: { id: true, name: true, image: true } },
        _count: { select: { participations: true } },
      },
    })

    return NextResponse.json(trip, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.errors }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
