import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { notFound } from "next/navigation"
import { TripDetailView } from "@/components/trips/TripDetailView"
import type { Metadata } from "next"

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trip = await prisma.trip.findUnique({
    where: { id: params.id },
    select: { name: true },
  })
  return { title: trip?.name ?? "Trasa" }
}

type PrismaParticipation = {
  id: string
  userId: string
  tripId: string
  status: string
  requestedAt: Date
  acceptedAt: Date | null
}

export default async function TripDetailPage({ params }: Props) {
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

  if (!trip) notFound()

  const userId = session?.user?.id ?? null

  const myParticipation = userId
    ? (trip.participations.find(
        (p: PrismaParticipation) => p.userId === userId
      ) ?? null)
    : null

  const isOrganizer = userId === trip.organizerId

  const acceptedCount = trip.participations.filter(
    (p: PrismaParticipation) => p.status === "ACCEPTED"
  ).length

  const hasAccess =
    isOrganizer || myParticipation?.status === "ACCEPTED"

  type TripWithParticipations = typeof trip & {
    participations: Array<{
      id: string
      userId: string
      status: "PENDING" | "ACCEPTED" | "REJECTED"
      requestedAt: Date
      acceptedAt: Date | null
      user: { id: string; name: string | null; image: string | null }
    }>
  }

  return (
    <TripDetailView
      trip={trip as TripWithParticipations}
      userId={userId}
      myParticipation={
        myParticipation
          ? {
              id: myParticipation.id,
              status: myParticipation.status as "PENDING" | "ACCEPTED" | "REJECTED",
            }
          : null
      }
      isOrganizer={isOrganizer}
      acceptedCount={acceptedCount}
      hasAccess={hasAccess}
    />
  )
}
