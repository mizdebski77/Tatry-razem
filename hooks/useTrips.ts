import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import type { TripSummary } from "@/types"

interface TripsFilters {
  difficulty?: string
  pace?: string
  hasCar?: string
  dateFrom?: string
  dateTo?: string
  page?: number
}

interface TripsResponse {
  trips: TripSummary[]
  total: number
  page: number
  totalPages: number
}

export function useTrips(filters: TripsFilters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, String(v)) })

  return useQuery<TripsResponse>({
    queryKey: ["trips", filters],
    queryFn: async () => {
      const res = await fetch(`/api/trips?${params}`)
      if (!res.ok) throw new Error("Failed to fetch trips")
      return res.json()
    },
  })
}

export function useTrip(id: string) {
  return useQuery({
    queryKey: ["trip", id],
    queryFn: async () => {
      const res = await fetch(`/api/trips/${id}`)
      if (!res.ok) throw new Error("Trip not found")
      return res.json()
    },
    enabled: !!id,
  })
}

export function useJoinTrip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (tripId: string) => {
      const res = await fetch("/api/participations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      return res.json()
    },
    onSuccess: (_data: unknown, tripId: string) => {
      queryClient.invalidateQueries({ queryKey: ["trip", tripId] })
    },
  })
}

export function useMessages(tripId: string) {
  return useQuery({
    queryKey: ["messages", tripId],
    queryFn: async () => {
      const res = await fetch(`/api/messages?tripId=${tripId}`)
      if (!res.ok) throw new Error("Forbidden")
      return res.json()
    },
    refetchInterval: 4000,
    enabled: !!tripId,
  })
}
