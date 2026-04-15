export type DifficultyLevel = 1 | 2 | 3 | 4
export type PaceLevel = 1 | 2 | 3 | 4
export type ParticipationStatus = "PENDING" | "ACCEPTED" | "REJECTED"

export interface TripSummary {
  id: string
  name: string
  description: string | null
  tripDate: Date | string
  maxParticipants: number
  difficulty: number
  pace: number
  hasCar: boolean
  fuelSplit: boolean
  meetingPoint: string | null
  distanceKm: number | null
  elevationM: number | null
  createdAt: Date | string
  organizer: { id: string; name: string | null; image: string | null }
  _count: { participations: number }
}

export interface TripDetail extends TripSummary {
  routeDetails: string | null
  participations: {
    id: string
    status: ParticipationStatus
    requestedAt: Date
    user: { id: string; name: string | null; image: string | null }
  }[]
}

export interface WeatherData {
  stationName: string
  temperature: number
  feelsLike: number
  windSpeed: number
  windGust: number
  pressure: number
  humidity: number
  conditions: string
  avalancheLevel: 1 | 2 | 3 | 4 | 5
  avalancheDescription: string
  snowDepthCm: number
  trailConditions: string
  updatedAt: string
  warnings: string[]
}

export const DIFFICULTY_MAP: Record<DifficultyLevel, {
  label: string
  labelEn: string
  description: string
  color: string
  bgColor: string
  barColor: string
}> = {
  1: {
    label: "Łatwy",
    labelEn: "Easy",
    description: "Szlaki oznakowane, niskie przewyższenia, brak ekspozycji",
    color: "text-green-700",
    bgColor: "bg-green-100",
    barColor: "bg-green-500",
  },
  2: {
    label: "Średni",
    labelEn: "Moderate",
    description: "Wymagające podejścia, możliwe strome odcinki",
    color: "text-blue-700",
    bgColor: "bg-blue-100",
    barColor: "bg-blue-500",
  },
  3: {
    label: "Trudny",
    labelEn: "Hard",
    description: "Strome zejścia, łańcuchy, klamry, eksponowane odcinki",
    color: "text-orange-700",
    bgColor: "bg-orange-100",
    barColor: "bg-orange-500",
  },
  4: {
    label: "Ekspert",
    labelEn: "Expert",
    description: "Orla Perć lub podobne, wymagane doświadczenie i kondycja",
    color: "text-red-700",
    bgColor: "bg-red-100",
    barColor: "bg-red-500",
  },
}

export const PACE_MAP: Record<PaceLevel, {
  label: string
  description: string
  emoji: string
}> = {
  1: { label: "Spacerowy", description: "Dużo przerw, zdjęcia, podziwianie widoków", emoji: "🌸" },
  2: { label: "Standardowy", description: "Czasy z mapy turystycznej", emoji: "🗺️" },
  3: { label: "Szybki", description: "Mało przerw, sprawne tempo", emoji: "⚡" },
  4: { label: "Sportowy", description: "Styl trail running, dla kondycyjnych", emoji: "🏃" },
}

// formatDate lives in lib/utils.ts - import from there

