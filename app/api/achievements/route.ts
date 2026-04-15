import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const schema = z.object({ achievementId: z.string() })

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { achievementId } = schema.parse(await req.json())

  const existing = await prisma.userAchievement.findUnique({
    where: { userId_achievementId: { userId: session.user.id, achievementId } },
  })
  if (existing) return NextResponse.json({ error: "Already earned" }, { status: 400 })

  const ua = await prisma.userAchievement.create({
    data: { userId: session.user.id, achievementId },
    include: { achievement: true },
  })

  return NextResponse.json(ua, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { achievementId } = schema.parse(await req.json())

  await prisma.userAchievement.deleteMany({
    where: { userId: session.user.id, achievementId },
  })

  return NextResponse.json({ success: true })
}
