import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { TripCard } from "@/components/trips/TripCard"
import { Mountain, MapPin, Trophy, Route, Calendar, MessageCircle, Star } from "lucide-react"
import type { Metadata } from "next"

interface Props { params: { id: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await prisma.user.findUnique({ where: { id: params.id }, select: { name: true } })
  return { title: user?.name ?? "Profil użytkownika" }
}

export default async function PublicProfilePage({ params }: Props) {
  const session = await getServerSession(authOptions)
  const isOwnProfile = session?.user?.id === params.id

  const user = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      _count: { select: { trips: true, achievements: true } },
      achievements: {
        include: { achievement: true },
        orderBy: { completedAt: "desc" },
        take: 6,
      },
    },
  })

  if (!user) notFound()

  const [organizedTrips, completedTrips] = await Promise.all([
    prisma.trip.findMany({
      where: { organizerId: params.id, tripDate: { gte: new Date() } },
      include: {
        organizer: { select: { id: true, name: true, image: true } },
        _count: { select: { participations: { where: { status: "ACCEPTED" } } } },
      },
      orderBy: { tripDate: "asc" },
      take: 6,
    }),
    prisma.participation.count({
      where: { userId: params.id, status: "ACCEPTED", trip: { tripDate: { lt: new Date() } } },
    }),
  ])

  const initials = (user.name ?? "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <div className="bg-[#f5f5f0] min-h-screen">
      {/* Profile header */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="shrink-0">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? ""}
                  width={96}
                  height={96}
                  className="rounded-2xl border-2 border-gray-100 shadow-sm"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-forest-600 flex items-center justify-center text-white text-3xl font-black shadow-sm">
                  {initials}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-1">
                    {user.name ?? "Użytkownik"}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-400 text-sm font-semibold">
                    <Calendar size={13} />
                    <span>Dołączył {new Date(user.createdAt).toLocaleDateString("pl-PL", { month: "long", year: "numeric" })}</span>
                  </div>
                </div>
                {isOwnProfile && (
                  <Link href="/profile" className="btn-primary text-sm">
                    Edytuj profil
                  </Link>
                )}
              </div>

              {/* Stats row */}
              <div className="flex gap-6 mt-5">
                {[
                  { icon: Mountain, label: "Wycieczki", value: user._count.trips, color: "text-forest-600" },
                  { icon: Route, label: "Ukończone", value: completedTrips, color: "text-blue-600" },
                  { icon: Trophy, label: "Szczyty", value: user._count.achievements, color: "text-amber-600" },
                  { icon: MapPin, label: "Kilometry", value: `${Math.round(user.totalKm)} km`, color: "text-orange-600" },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="text-center">
                    <div className={`text-xl font-black ${color} tracking-tight`}>{value}</div>
                    <div className="text-xs text-gray-400 font-semibold">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left sidebar */}
        <div className="space-y-5">
          {/* Achievements */}
          {user.achievements.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <h2 className="font-black text-gray-900 tracking-tight mb-4 flex items-center gap-2">
                <Trophy size={16} className="text-amber-500" />
                Zdobyte szczyty ({user._count.achievements})
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {user.achievements.map(({ achievement }: any) => (
                  <div key={achievement.id} className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                    <div className="text-xl mb-1">{achievement.iconEmoji ?? "⛰️"}</div>
                    <div className="text-xs font-black text-gray-900 tracking-tight">{achievement.name}</div>
                    {achievement.elevationM && (
                      <div className="text-xs text-emerald-600 font-bold">{achievement.elevationM} m</div>
                    )}
                  </div>
                ))}
              </div>
              {user._count.achievements > 6 && (
                <p className="text-xs text-gray-400 font-semibold text-center mt-3">
                  +{user._count.achievements - 6} więcej szczytów
                </p>
              )}
            </div>
          )}

          {/* Trust badge */}
          <div className="bg-forest-50 border border-forest-100 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star size={14} className="text-forest-600 fill-forest-600" />
              <span className="font-black text-forest-800 text-sm tracking-tight">Zaufany wędrowiec</span>
            </div>
            <p className="text-xs text-forest-700 font-medium">
              {user._count.trips >= 5
                ? `${user._count.trips} zorganizowanych wycieczek`
                : "Aktywny uczestnik społeczności Tatry Razem"}
            </p>
          </div>
        </div>

        {/* Right — trips */}
        <div className="lg:col-span-2">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-black text-gray-900 tracking-tight text-xl">
              Nadchodzące wycieczki
            </h2>
          </div>

          {organizedTrips.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {organizedTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip as any} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-2xl py-14 text-center shadow-sm">
              <Mountain size={36} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 font-semibold text-sm">
                {isOwnProfile ? "Nie masz zaplanowanych wycieczek" : "Brak zaplanowanych wycieczek"}
              </p>
              {isOwnProfile && (
                <Link href="/trips/new" className="btn-primary text-sm mt-4 inline-flex">
                  Zaplanuj wycieczkę
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
