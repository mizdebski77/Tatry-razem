import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { TripCard } from "@/components/trips/TripCard"
import { Mountain, Plus, Clock, Check, History, Map, Trophy, ArrowRight } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect("/login")

  const userId = session.user.id
  const now = new Date()

  const [organizedTrips, myParticipations, user] = await Promise.all([
    prisma.trip.findMany({
      where: { organizerId: userId, tripDate: { gte: now } },
      include: {
        organizer: { select: { id: true, name: true, image: true } },
        _count: { select: { participations: { where: { status: "ACCEPTED" } } } },
      },
      orderBy: { tripDate: "asc" },
    }),
    prisma.participation.findMany({
      where: { userId },
      include: {
        trip: {
          include: {
            organizer: { select: { id: true, name: true, image: true } },
            _count: { select: { participations: { where: { status: "ACCEPTED" } } } },
          },
        },
      },
      orderBy: { requestedAt: "desc" },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      include: { _count: { select: { trips: true, achievements: true } } },
    }),
  ])

  const pendingRequests = myParticipations.filter((p: any) => p.status === "PENDING" && new Date(p.trip.tripDate) >= now)
  const acceptedUpcoming = myParticipations.filter((p: any) => p.status === "ACCEPTED" && new Date(p.trip.tripDate) >= now)
  const pastTrips = myParticipations.filter((p: any) => new Date(p.trip.tripDate) < now && p.status === "ACCEPTED")
  const pendingInMyTrips = await prisma.participation.count({ where: { trip: { organizerId: userId }, status: "PENDING" } })

  return (
    <div className="bg-[#f5f5f0] min-h-screen">
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-start justify-between">
          <div>
            <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">Witaj z powrotem</p>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              Cześć, {session.user.name?.split(" ")[0] ?? "Wędrowcze"} 👋
            </h1>
          </div>
          <Link href="/trips/new" className="btn-primary">
            <Plus size={16} /> Dodaj trasę
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Map, label: "Wycieczki", value: user?._count.trips ?? 0, color: "text-forest-600", bg: "bg-forest-50" },
            { icon: Check, label: "Ukończone", value: pastTrips.length, color: "text-blue-600", bg: "bg-blue-50" },
            { icon: Mountain, label: "Kilometry", value: `${user?.totalKm ?? 0} km`, color: "text-orange-600", bg: "bg-orange-50" },
            { icon: Trophy, label: "Szczyty", value: user?._count.achievements ?? 0, color: "text-purple-600", bg: "bg-purple-50" },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                <Icon size={18} className={color} />
              </div>
              <p className={`text-2xl font-black tracking-tight ${color}`}>{value}</p>
              <p className="text-xs text-gray-400 font-semibold mt-0.5 uppercase tracking-wide">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-black text-gray-900 tracking-tight flex items-center gap-2">
                  <Map size={16} className="text-forest-600" /> Moje wycieczki
                  {pendingInMyTrips > 0 && (
                    <span className="badge bg-orange-100 text-orange-700 ml-1">{pendingInMyTrips} oczekujących</span>
                  )}
                </h2>
              </div>
              {organizedTrips.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {organizedTrips.map((trip) => <TripCard key={trip.id} trip={trip as any} />)}
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-2xl text-center py-10 shadow-sm">
                  <Mountain size={36} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-gray-400 text-sm font-semibold mb-3">Brak zaplanowanych wycieczek</p>
                  <Link href="/trips/new" className="btn-primary text-sm">Zaplanuj wycieczkę</Link>
                </div>
              )}
            </div>

            {acceptedUpcoming.length > 0 && (
              <div>
                <h2 className="font-black text-gray-900 tracking-tight flex items-center gap-2 mb-4">
                  <Check size={16} className="text-emerald-500" /> Dołączone wycieczki
                </h2>
                <div className="grid grid-cols-1 gap-3">
                  {acceptedUpcoming.map(({ trip }: any) => <TripCard key={trip.id} trip={trip as any} />)}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {pendingRequests.length > 0 && (
              <div>
                <h2 className="font-black text-gray-900 tracking-tight flex items-center gap-2 mb-4">
                  <Clock size={16} className="text-orange-500" /> Oczekujące ({pendingRequests.length})
                </h2>
                <div className="space-y-2">
                  {pendingRequests.map(({ trip, id }: any) => (
                    <Link key={id} href={`/trips/${trip.id}`} className="bg-white border border-gray-100 rounded-2xl flex items-center gap-3 p-4 hover:border-gray-200 transition-colors shadow-sm">
                      <Clock size={14} className="text-orange-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 truncate text-sm tracking-tight">{trip.name}</p>
                        <p className="text-xs text-gray-400 font-medium">{new Date(trip.tripDate).toLocaleDateString("pl-PL")}</p>
                      </div>
                      <span className="badge bg-orange-100 text-orange-700">Oczekuje</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {pastTrips.length > 0 && (
              <div>
                <h2 className="font-black text-gray-900 tracking-tight flex items-center gap-2 mb-4">
                  <History size={16} className="text-gray-400" /> Historia
                </h2>
                <div className="space-y-2">
                  {pastTrips.slice(0, 5).map(({ trip, id }: any) => (
                    <Link key={id} href={`/trips/${trip.id}`} className="bg-white border border-gray-100 rounded-2xl flex items-center gap-3 p-4 hover:border-gray-200 transition-colors shadow-sm opacity-70">
                      <Mountain size={14} className="text-gray-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-700 truncate text-sm tracking-tight">{trip.name}</p>
                        <p className="text-xs text-gray-400 font-medium">
                          {new Date(trip.tripDate).toLocaleDateString("pl-PL")}
                          {trip.distanceKm && ` · ${trip.distanceKm} km`}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-forest-50 border border-forest-100 rounded-2xl p-5">
              <h3 className="font-black text-forest-800 mb-3 tracking-tight">Szybkie akcje</h3>
              <div className="space-y-2">
                {[
                  { href: "/trips/search", label: "Znajdź nową wycieczkę" },
                  { href: "/profile", label: "Moje osiągnięcia" },
                  { href: "/pogoda", label: "Warunki TOPR" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="flex items-center gap-2 text-forest-700 hover:text-forest-900 text-sm font-bold">
                    <ArrowRight size={12} /> {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
