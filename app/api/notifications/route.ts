import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id

  // 1. Pending join requests on MY trips
  const pendingRequests = await prisma.participation.findMany({
    where: { trip: { organizerId: userId }, status: "PENDING" },
    include: {
      user: { select: { id: true, name: true, image: true } },
      trip: { select: { id: true, name: true } },
    },
    orderBy: { requestedAt: "desc" },
    take: 10,
  })

  // 2. My requests that were accepted or rejected
  const myStatusChanges = await prisma.participation.findMany({
    where: { userId, status: { in: ["ACCEPTED", "REJECTED"] } },
    include: { trip: { select: { id: true, name: true } } },
    orderBy: { acceptedAt: "desc" },
    take: 10,
  })

  // 3. Unread messages in chats I'm part of
  const myAcceptedTrips = await prisma.participation.findMany({
    where: { userId, status: "ACCEPTED" },
    select: { tripId: true },
  })
  const organizedTrips = await prisma.trip.findMany({
    where: { organizerId: userId },
    select: { id: true },
  })
  const myTripIds = [
    ...myAcceptedTrips.map((p: { tripId: string }) => p.tripId),
    ...organizedTrips.map((t: { id: string }) => t.id),
  ]

  const recentMessages = myTripIds.length > 0 ? await prisma.message.findMany({
    where: {
      tripId: { in: myTripIds },
      userId: { not: userId },
      sentAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
      trip: { select: { id: true, name: true } },
    },
    orderBy: { sentAt: "desc" },
    take: 10,
  }) : []

  const notifications = [
    ...pendingRequests.map((p: any) => ({
      id: `req-${p.id}`,
      type: "join_request" as const,
      title: "Nowa prośba dołączenia",
      body: `${p.user.name ?? "Ktoś"} chce dołączyć do "${p.trip.name}"`,
      href: `/trips/${p.trip.id}`,
      user: p.user,
      createdAt: p.requestedAt,
      read: false,
    })),
    ...myStatusChanges.map((p: any) => ({
      id: `status-${p.id}`,
      type: p.status === "ACCEPTED" ? "accepted" as const : "rejected" as const,
      title: p.status === "ACCEPTED" ? "Prośba zaakceptowana!" : "Prośba odrzucona",
      body: `"${p.trip.name}"`,
      href: `/trips/${p.trip.id}`,
      user: null,
      createdAt: p.acceptedAt ?? new Date(),
      read: false,
    })),
    ...recentMessages.map((m: any) => ({
      id: `msg-${m.id}`,
      type: "message" as const,
      title: "Nowa wiadomość",
      body: `${m.user.name ?? "Ktoś"}: ${m.content.slice(0, 60)}${m.content.length > 60 ? "…" : ""}`,
      href: `/trips/${m.trip.id}/chat`,
      user: m.user,
      createdAt: m.sentAt,
      read: false,
    })),
  ]

  // Sort by date desc
  notifications.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return NextResponse.json({ notifications: notifications.slice(0, 20) })
}
