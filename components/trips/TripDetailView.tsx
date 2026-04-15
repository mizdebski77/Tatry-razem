"use client"

import React, { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import {
  Mountain, Calendar, Users, Car, Timer, MapPin, ArrowUp,
  Ruler, Check, X, Clock, MessageCircle, ChevronRight,
  AlertTriangle, UserCheck, Navigation, Fuel, Info
} from "lucide-react"
import { DIFFICULTY_MAP, PACE_MAP, formatDate } from "@/types"
import { formatDate as fmtDate } from "@/lib/utils"

type ParticipationStatus = "PENDING" | "ACCEPTED" | "REJECTED"

interface TripUser {
  id: string
  name: string | null
  image: string | null
}

interface TripParticipation {
  id: string
  userId: string
  status: ParticipationStatus
  requestedAt: Date | string
  user: TripUser
}

interface TripData {
  id: string
  name: string
  description: string | null
  routeDetails: string | null
  tripDate: Date | string
  maxParticipants: number
  difficulty: number
  pace: number
  hasCar: boolean
  fuelSplit: boolean
  meetingPoint: string | null
  distanceKm: number | null
  elevationM: number | null
  organizer: TripUser
  participations: TripParticipation[]
}

interface Props {
  trip: TripData
  userId: string | null
  myParticipation: { id: string; status: ParticipationStatus } | null
  isOrganizer: boolean
  acceptedCount: number
  hasAccess: boolean
}

const PACE_LABELS: Record<number, string> = {
  1: "Spokojne",
  2: "Standardowe",
  3: "Szybkie",
  4: "Biegowe",
}

const TATRA_IMAGES = [
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
  "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1200&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=80",
  "https://images.unsplash.com/photo-1476611338391-6f395a0dd82e?w=1200&q=80",
]

function getHeroImg(id: string) {
  const idx = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % TATRA_IMAGES.length
  return TATRA_IMAGES[idx]
}

function Avatar({ user, size = 36 }: { user: TripUser; size?: number }) {
  if (user.image) {
    return (
      <Image src={user.image} alt={user.name ?? ""} width={size} height={size}
        className="rounded-full border-2 border-white shadow-sm" style={{ width: size, height: size }} />
    )
  }
  return (
    <div className="rounded-full bg-forest-600 flex items-center justify-center text-white font-black border-2 border-white shadow-sm"
      style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {(user.name ?? "?")[0].toUpperCase()}
    </div>
  )
}

export function TripDetailView({ trip, userId, myParticipation, isOrganizer, acceptedCount, hasAccess }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [participations, setParticipations] = useState<TripParticipation[]>(trip.participations)

  const diff = DIFFICULTY_MAP[trip.difficulty as 1 | 2 | 3 | 4]
  const spotsLeft = trip.maxParticipants - acceptedCount
  const isFull = spotsLeft <= 0
  const isPast = new Date(trip.tripDate) < new Date()
  const pending = participations.filter((p) => p.status === "PENDING")
  const accepted = participations.filter((p) => p.status === "ACCEPTED")

  const DIFF_BG: Record<number, string> = {
    1: "bg-emerald-500", 2: "bg-blue-500", 3: "bg-orange-500", 4: "bg-red-500"
  }

  async function handleJoin() {
    if (!userId) return router.push("/login")
    setLoading(true)
    try {
      const res = await fetch("/api/participations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: trip.id }),
      })
      if (!res.ok) throw new Error((await res.json() as { error: string }).error)
      toast.success("Prośba wysłana! Czekaj na akceptację.")
      router.refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Błąd")
    } finally { setLoading(false) }
  }

  async function handleParticipation(participationId: string, action: "accept" | "reject") {
    try {
      const res = await fetch(`/api/participations/${participationId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) throw new Error()
      const updated = await res.json() as { status: ParticipationStatus }
      setParticipations((prev) => prev.map((p) => p.id === participationId ? { ...p, status: updated.status } : p))
      toast.success(action === "accept" ? "Zaakceptowano!" : "Odrzucono")
    } catch { toast.error("Błąd") }
  }

  async function handleLeave() {
    if (!myParticipation) return
    setLoading(true)
    try {
      await fetch(`/api/participations/${myParticipation.id}`, { method: "DELETE" })
      toast.success("Opuściłeś wycieczkę")
      router.refresh()
    } catch { toast.error("Błąd") }
    finally { setLoading(false) }
  }

  return (
    <div className="bg-[#f5f5f0] min-h-screen">

      {/* Hero image banner */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(\'${getHeroImg(trip.id)}\')` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 md:left-10">
          <div className="flex items-center gap-3 mb-3">
            <span className={`text-white text-xs font-black px-3 py-1.5 rounded-full shadow-sm ${DIFF_BG[trip.difficulty] ?? "bg-gray-500"}`}>
              {diff?.label}
            </span>
            <span className="bg-white/20 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/30">
              {PACE_LABELS[trip.pace] ?? ""}
            </span>
            {trip.hasCar && (
              <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                <Car size={11} /> Carpool dostępny
              </span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight mb-2">
            {trip.name}
          </h1>
          <p className="text-white/70 font-semibold flex items-center gap-2">
            <Calendar size={14} />
            {fmtDate(trip.tripDate)}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── MAIN ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Stats bar */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { icon: Timer, label: "Tempo", value: PACE_LABELS[trip.pace] ?? "" },
                  { icon: Users, label: "Miejsca", value: `${spotsLeft}/${trip.maxParticipants}` },
                  ...(trip.distanceKm != null ? [{ icon: Ruler, label: "Dystans", value: `${trip.distanceKm} km` }] : []),
                  ...(trip.elevationM != null ? [{ icon: ArrowUp, label: "Przewyższenie", value: `${trip.elevationM} m` }] : []),
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="text-center bg-gray-50 rounded-xl py-3 border border-gray-100">
                    <Icon size={15} className="text-forest-500 mx-auto mb-1" />
                    <div className="text-sm font-black text-gray-900 tracking-tight">{value}</div>
                    <div className="text-xs text-gray-400 font-semibold">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Meeting point */}
            {trip.meetingPoint && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                  <MapPin size={16} className="text-orange-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-0.5">Punkt zbiórki</p>
                  <p className="font-bold text-gray-900">{trip.meetingPoint}</p>
                </div>
              </div>
            )}

            {/* Carpool info */}
            {trip.hasCar && (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Car size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-black text-blue-900 tracking-tight">Carpool dostępny</p>
                    {trip.fuelSplit && <p className="text-sm text-blue-600 font-semibold">Dzielony koszt paliwa</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-blue-700 font-semibold bg-blue-100 rounded-xl p-3 border border-blue-200">
                  <Info size={13} className="shrink-0" />
                  Szczegóły przejazdu dostępne w czacie grupowym po dołączeniu
                </div>
              </div>
            )}

            {/* Description */}
            {trip.description && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                <h2 className="font-black text-gray-900 mb-3 tracking-tight">Opis wycieczki</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">{trip.description}</p>
              </div>
            )}

            {/* Route details */}
            {trip.routeDetails && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                <h2 className="font-black text-gray-900 mb-3 tracking-tight flex items-center gap-2">
                  <Mountain size={15} className="text-forest-500" /> Szczegóły trasy
                </h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">{trip.routeDetails}</p>
              </div>
            )}

            {/* Pending requests — organizer only */}
            {isOrganizer && pending.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 shadow-sm">
                <h2 className="font-black text-orange-900 mb-4 flex items-center gap-2 tracking-tight">
                  <Clock size={15} /> Oczekujące prośby ({pending.length})
                </h2>
                <div className="space-y-3">
                  {pending.map((p) => (
                    <div key={p.id} className="bg-white rounded-xl p-3 flex items-center gap-3 border border-orange-100">
                      <Avatar user={p.user} size={36} />
                      <Link href={`/users/${p.user.id}`} className="flex-1 font-bold text-gray-900 hover:text-forest-700 transition-colors">
                        {p.user.name ?? "Użytkownik"}
                      </Link>
                      <button onClick={() => handleParticipation(p.id, "accept")}
                        className="p-2 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors">
                        <Check size={15} />
                      </button>
                      <button onClick={() => handleParticipation(p.id, "reject")}
                        className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors">
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accepted participants */}
            {accepted.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                <h2 className="font-black text-gray-900 mb-4 flex items-center gap-2 tracking-tight">
                  <UserCheck size={15} className="text-forest-500" /> Uczestnicy ({accepted.length})
                </h2>
                <div className="space-y-2">
                  {accepted.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                      <Avatar user={p.user} size={32} />
                      <Link href={`/users/${p.user.id}`} className="font-bold text-gray-800 hover:text-forest-700 transition-colors">
                        {p.user.name ?? "Uczestnik"}
                      </Link>
                      <span className="ml-auto flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">
                        <Check size={10} /> Zaakceptowany
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── SIDEBAR ── */}
          <div className="space-y-4">

            {/* Organizer */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Organizator</p>
              <Link href={`/users/${trip.organizer.id}`} className="flex items-center gap-3 group">
                <Avatar user={trip.organizer} size={44} />
                <div>
                  <p className="font-black text-gray-900 group-hover:text-forest-700 transition-colors tracking-tight">
                    {trip.organizer.name ?? "Organizator"}
                  </p>
                  {isOrganizer
                    ? <p className="text-xs text-forest-600 font-bold">To Twoja wycieczka</p>
                    : <p className="text-xs text-gray-400 font-semibold">Zobacz profil →</p>}
                </div>
              </Link>
            </div>

            {/* Action card */}
            {!isPast && !isOrganizer && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                {!userId ? (
                  <Link href="/login" className="btn-primary w-full">Zaloguj się, aby dołączyć</Link>
                ) : myParticipation?.status === "ACCEPTED" ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-3">
                      <Check size={15} /><span className="font-bold text-sm">Jesteś uczestnikiem!</span>
                    </div>
                    <Link href={`/trips/${trip.id}/chat`} className="btn-primary w-full">
                      <MessageCircle size={15} /> Czat grupowy <ChevronRight size={14} />
                    </Link>
                    <button onClick={handleLeave} disabled={loading}
                      className="w-full text-sm text-red-500 hover:bg-red-50 py-2 rounded-xl transition-colors font-semibold">
                      Opuść wycieczkę
                    </button>
                  </div>
                ) : myParticipation?.status === "PENDING" ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 bg-orange-50 text-orange-800 border border-orange-200 rounded-xl p-3">
                      <Clock size={15} /><span className="font-bold text-sm">Oczekujesz na akceptację</span>
                    </div>
                    <button onClick={handleLeave} disabled={loading}
                      className="w-full text-sm text-red-500 hover:bg-red-50 py-2 rounded-xl transition-colors font-semibold">
                      Anuluj prośbę
                    </button>
                  </div>
                ) : myParticipation?.status === "REJECTED" ? (
                  <div className="flex items-center gap-2 bg-red-50 text-red-800 border border-red-200 rounded-xl p-3">
                    <X size={15} /><span className="font-bold text-sm">Prośba odrzucona</span>
                  </div>
                ) : isFull ? (
                  <div className="flex items-center gap-2 bg-gray-50 text-gray-600 border border-gray-200 rounded-xl p-3">
                    <AlertTriangle size={15} /><span className="font-bold text-sm">Brak wolnych miejsc</span>
                  </div>
                ) : (
                  <button onClick={handleJoin} disabled={loading} className="btn-primary w-full py-3.5">
                    <Users size={16} /> {loading ? "Wysyłanie..." : "Dołącz do wycieczki"}
                  </button>
                )}
              </div>
            )}

            {/* Organizer chat access */}
            {isOrganizer && hasAccess && accepted.length > 0 && (
              <Link href={`/trips/${trip.id}/chat`}
                className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-3 hover:border-forest-300 hover:bg-forest-50 transition-colors shadow-sm group">
                <div className="w-10 h-10 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center">
                  <MessageCircle size={18} className="text-forest-600" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-gray-900 tracking-tight text-sm">Czat grupowy</p>
                  <p className="text-xs text-gray-400 font-semibold">{accepted.length} uczestników</p>
                </div>
                <ChevronRight size={15} className="text-gray-300 group-hover:text-forest-500 transition-colors" />
              </Link>
            )}

            {/* Difficulty */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Trudność</p>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-white text-xs font-black px-3 py-1 rounded-full ${DIFF_BG[trip.difficulty] ?? "bg-gray-500"}`}>
                  {diff?.label}
                </span>
              </div>
              <p className="text-sm text-gray-500 font-medium">{diff?.description}</p>
              <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${diff?.barColor ?? ""}`} style={{ width: `${trip.difficulty * 25}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
