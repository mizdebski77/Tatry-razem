import { prisma } from "@/lib/prisma"

type NotificationType = "JOIN_REQUEST" | "REQUEST_ACCEPTED" | "REQUEST_REJECTED" | "NEW_MESSAGE"

interface CreateNotificationInput {
  userId: string
  type: NotificationType
  title: string
  body: string
  href?: string
}

export async function createNotification(input: CreateNotificationInput) {
  try {
    await prisma.notification.create({ data: input })
  } catch (err) {
    // Never let notification failure break the main action
    console.error("Failed to create notification:", err)
  }
}
