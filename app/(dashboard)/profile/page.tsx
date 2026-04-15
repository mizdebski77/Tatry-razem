import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { AchievementChecklist } from "@/components/profile/AchievementChecklist"
import Image from "next/image"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Profil" }

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/login")

  const [user, allAchievements, completedTrips] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        achievements: { include: { achievement: true } },
        _count: { select: { trips: true } },
      },
    }),
    prisma.achievement.findMany({ orderBy: [{ region: "asc" }, { elevationM: "desc" }] }),
    prisma.participation.findMany({
      where: { userId: session.user.id, status: "ACCEPTED", trip: { tripDate: { lt: new Date() } } },
      include: { trip: { select: { name: true, distanceKm: true, elevationM: true, tripDate: true } } },
      orderBy: { trip: { tripDate: "desc" } },
    }),
  ])

  if (!user) redirect("/login")

  const earnedIds = new Set(user.achievements.map((a: { achievementId: string }) => a.achievementId))
  const totalKm = completedTrips.reduce((sum: number, p: { trip: { distanceKm: number | null } }) => sum + (p.trip.distanceKm ?? 0), 0)

  // Group achievements by region
  const byRegion = allAchievements.reduce<Record<string, typeof allAchievements>>((acc: Record<string, typeof allAchievements>, a: typeof allAchievements[0]) => {
    const r = a.region ?? "Inne"
    if (!acc[r]) acc[r] = []
    acc[r].push(a)
    return acc
  }, {})

  const initials = (user.name ?? "?").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <div className="page-container py-10 bg-[#f5f5f0] min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile card */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 text-center">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? ""}
                width={80}
                height={80}
                className="rounded-full mx-auto mb-4"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                {initials}
              </div>
            )}
            <h1 className="text-xl font-bold text-gray-900">{user.name}</h1>
            <p className="text-gray-500 text-sm mt-1">{user.email}</p>
          </div>

          {/* Stats */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 space-y-4">
            <h2 className="font-semibold text-gray-900">Statystyki</h2>
            {[
              { label: "Zorganizowane wycieczki", value: user._count.trips },
              { label: "Ukończone trasy", value: completedTrips.length },
              { label: "Łączny dystans", value: `${totalKm.toFixed(1)} km` },
              { label: "Zdobyte szczyty", value: `${earnedIds.size} / ${allAchievements.length}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                <span className="text-sm text-gray-600">{label}</span>
                <span className="font-semibold text-gray-900">{value}</span>
              </div>
            ))}
          </div>

          {/* Progress */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">Postęp zdobywania szczytów</span>
              <span className="text-sm font-bold text-forest-600">
                {Math.round((earnedIds.size / allAchievements.length) * 100)}%
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-forest-600 rounded-full transition-all duration-700"
                style={{ width: `${(earnedIds.size / allAchievements.length) * 100}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1.5">
              {earnedIds.size} z {allAchievements.length} szczytów
            </p>
          </div>
        </div>

        {/* Achievements */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Osiągnięcia szczytowe</h2>
          <AchievementChecklist
            byRegion={byRegion}
            earnedIds={Array.from(earnedIds) as string[]}
            userId={session.user.id}
          />
        </div>
      </div>
    </div>
  )
}
