import { prisma } from "@/lib/prisma"
import { TripCard } from "@/components/trips/TripCard"
import { TripFilters } from "@/components/trips/TripFilters"
import { Search, SlidersHorizontal } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Znajdź trasę" }

interface SearchParams {
  difficulty?: string
  pace?: string
  hasCar?: string
  dateFrom?: string
  dateTo?: string
  maxDistance?: string
  region?: string
  fuelSplit?: string
  spots?: string
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const where: Record<string, unknown> = { tripDate: { gte: new Date() } }

  if (searchParams.difficulty) where.difficulty = parseInt(searchParams.difficulty)
  if (searchParams.pace) where.pace = parseInt(searchParams.pace)
  if (searchParams.hasCar === "true") where.hasCar = true
  if (searchParams.fuelSplit === "true") where.fuelSplit = true
  if (searchParams.dateFrom || searchParams.dateTo) {
    where.tripDate = {
      gte: searchParams.dateFrom ? new Date(searchParams.dateFrom) : new Date(),
      ...(searchParams.dateTo ? { lte: new Date(searchParams.dateTo) } : {}),
    }
  }
  if (searchParams.maxDistance) {
    const maxKm = parseInt(searchParams.maxDistance)
    where.distanceKm = { lte: maxKm }
  }
  // meetingPoint contains region name (basic filter)
  if (searchParams.region) {
    const regionMap: Record<string, string> = {
      wysokie: "Tatry Wysokie",
      zachodnie: "Tatry Zachodnie",
      slowackie: "Słowackie",
      podhale: "Zakopane",
    }
    const regionStr = regionMap[searchParams.region]
    if (regionStr) {
      where.OR = [
        { name: { contains: regionStr, mode: "insensitive" } },
        { description: { contains: regionStr, mode: "insensitive" } },
        { meetingPoint: { contains: regionStr, mode: "insensitive" } },
      ]
    }
  }

  const trips = await prisma.trip.findMany({
    where,
    include: {
      organizer: { select: { id: true, name: true, image: true } },
      _count: { select: { participations: { where: { status: "ACCEPTED" } } } },
    },
    orderBy: { tripDate: "asc" },
    take: 24,
  })

  // Filter by spots if requested
  const filteredTrips = searchParams.spots === "available"
    ? trips.filter(t => t._count.participations < t.maxParticipants)
    : trips

  const activeFilters = Object.values(searchParams).filter(Boolean).length

  return (
    <div className="bg-[#f5f5f0] min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">Wyszukiwarka</p>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Znajdź trasę</h1>
              <p className="text-gray-500 font-medium mt-1">
                {filteredTrips.length > 0
                  ? <>{filteredTrips.length} {filteredTrips.length === 1 ? "wycieczka" : "wycieczek"} {activeFilters > 0 ? `· ${activeFilters} aktywnych filtrów` : ""}</>
                  : "Brak wycieczek dla wybranych filtrów"
                }
              </p>
            </div>
            {activeFilters > 0 && (
              <div className="flex items-center gap-2 bg-forest-50 border border-forest-200 rounded-xl px-3 py-2 shrink-0">
                <SlidersHorizontal size={14} className="text-forest-600" />
                <span className="text-forest-700 text-sm font-black">{activeFilters} filtrów</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sticky top-24">
            <TripFilters currentFilters={searchParams} />
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {filteredTrips.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip as any} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl text-center py-20 shadow-sm">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search size={26} className="text-gray-300" />
              </div>
              <h3 className="font-black text-gray-700 mb-2 tracking-tight">Brak wycieczek</h3>
              <p className="text-gray-400 text-sm font-medium">Zmień filtry lub dodaj własną trasę</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
