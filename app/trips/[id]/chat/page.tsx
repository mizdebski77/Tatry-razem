import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { GroupChat } from "@/components/chat/GroupChat"
import type { Metadata } from "next"

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trip = await prisma.trip.findUnique({
    where: { id: params.id },
    select: { name: true },
  })
  return { title: `Czat — ${trip?.name ?? "Trasa"}` }
}

type PrismaUser = {
  id: string
  name: string | null
  image: string | null
}

type PrismaParticipation = {
  userId: string
  user: PrismaUser
}

export default async function ChatPage({ params }: Props) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id)
    redirect(`/login?callbackUrl=/trips/${params.id}/chat`)

  const userId = session.user.id

  const trip = await prisma.trip.findUnique({
    where: { id: params.id },
    include: {
      organizer: { select: { id: true, name: true, image: true } },
      participations: {
        where: { status: "ACCEPTED" },
        include: { user: { select: { id: true, name: true, image: true } } },
      },
    },
  })
  if (!trip) notFound()

  const isOrganizer = trip.organizerId === userId
  const participation = trip.participations.find(
    (p: PrismaParticipation) => p.userId === userId
  )
  const hasAccess = isOrganizer || !!participation

  if (!hasAccess) redirect(`/trips/${params.id}?access=pending`)

  const initialMessages = await prisma.message.findMany({
    where: { tripId: params.id },
    include: { user: { select: { id: true, name: true, image: true } } },
    orderBy: { sentAt: "asc" },
    take: 100,
  })

  const memberUsers = trip.participations.map(
    (p: PrismaParticipation) => p.user
  )
  const members: PrismaUser[] = [
    trip.organizer,
    ...memberUsers.filter(
      (u: PrismaUser) => u.id !== trip.organizerId
    ),
  ]

  type MessageWithUser = {
    id: string
    content: string
    sentAt: Date
    userId: string
    user: { id: string; name: string | null; image: string | null }
  }

  const typedMessages = initialMessages as MessageWithUser[]

  return (
    <GroupChat
      tripId={params.id}
      tripName={trip.name}
      userId={userId}
      currentUserName={session.user.name ?? ""}
      currentUserImage={session.user.image ?? null}
      members={members}
      initialMessages={typedMessages}
    />
  )
}
