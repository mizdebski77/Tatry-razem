"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { Users, Car, Calendar, ArrowUp, Ruler, Clock } from "lucide-react"
import { DIFFICULTY_MAP, PACE_MAP } from "@/types"
import { formatDate, pluralizeSpots, getSpotsLeft } from "@/lib/utils"
import type { TripSummary } from "@/types"

// Real Tatra mountain photos from Unsplash
const TATRA_IMAGES = [
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
  "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=600&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80",
  "https://images.unsplash.com/photo-1476611338391-6f395a0dd82e?w=600&q=80",
  "https://images.unsplash.com/photo-1522163182402-834f871fd851?w=600&q=80",
  "https://images.unsplash.com/photo-1628414630588-c2f7a26ebba4?w=600&q=80",
]

const DIFF_BADGE: Record<number, string> = {
  1: "bg-emerald-500",
  2: "bg-blue-500",
  3: "bg-orange-500",
  4: "bg-red-500",
}

// Clean pace labels — no emoji
const PACE_LABELS: Record<number, string> = {
  1: "Spokojne",
  2: "Standardowe",
  3: "Szybkie",
  4: "Biegowe",
}

interface TripCardProps {
  trip: TripSummary
  myParticipationStatus?: string | null
}

function getImg(id: string) {
  const idx = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % TATRA_IMAGES.length
  return TATRA_IMAGES[idx]
}

function ElevationSpark({ seed }: { seed: number }) {
  const profiles = [
    "0,22 20,18 45,11 70,5 90,8 110,14 130,20",
    "0,20 30,14 60,10 90,13 130,18",
    "0,22 40,14 70,7 95,10 130,19",
    "0,18 25,12 55,5 80,4 105,9 130,16",
  ]
  const pts = profiles[seed % profiles.length]
  const fill = pts + " 130,24 0,24"

  return (
    <div className="h-8 bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
      <svg viewBox="0 0 130 24" style={{ width: "100%", height: "100%" }}>
        <polygon points={fill} fill="rgba(45,106,45,0.08)" />
        <polyline points={pts} fill="none" stroke="#2d6a2d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

export function TripCard({ trip, myParticipationStatus }: TripCardProps) {
  const diff = DIFFICULTY_MAP[trip.difficulty as 1 | 2 | 3 | 4]
  const spotsLeft = getSpotsLeft(trip.maxParticipants, trip._count.participations)
  const isFull = spotsLeft === 0
  const spotsWarning = spotsLeft <= 2 && !isFull
  const seed = trip.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0)

  return (
    <Link href={`/trips/${trip.id}`}>
      <article className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col h-full">

        {/* Photo */}
        <div className="relative h-40 overflow-hidden flex-shrink-0">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            style={{ backgroundImage: `url('${getImg(trip.id)}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Difficulty badge */}
          <span className={`absolute top-3 left-3 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-sm ${DIFF_BADGE[trip.difficulty] ?? "bg-gray-500"}`}>
            {diff?.label ?? ""}
          </span>

          {/* Date */}
          <span className="absolute top-3 right-3 bg-white/95 text-gray-800 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            {formatDate(trip.tripDate, { day: "numeric", month: "short" })}
          </span>

          {/* Carpool badge */}
          {trip.hasCar && (
            <span className="absolute bottom-3 right-3 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
              <Car size={9} /> Carpool
            </span>
          )}

          {/* Organizer avatar */}
          <div className="absolute bottom-3 left-3">
            {trip.organizer.image ? (
              <Image src={trip.organizer.image} alt={trip.organizer.name ?? ""} width={26} height={26} className="rounded-full border-2 border-white shadow" />
            ) : (
              <div className="w-6.5 h-6.5 w-7 h-7 rounded-full bg-forest-600 border-2 border-white shadow flex items-center justify-center text-white text-xs font-black">
                {(trip.organizer.name ?? "?")[0].toUpperCase()}
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col flex-1">
          {/* Title */}
          <h3 className="font-black text-gray-900 text-sm leading-snug group-hover:text-forest-700 transition-colors line-clamp-2 mb-1 tracking-tight">
            {trip.name}
          </h3>

          {/* Meta */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-gray-400 font-semibold">{trip.organizer.name?.split(" ")[0]}</span>
            <span className="text-gray-200 text-xs">·</span>
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
              {PACE_LABELS[trip.pace as number] ?? ""}
            </span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {[
              { val: trip.distanceKm ? `${trip.distanceKm}` : "—", lab: "km" },
              { val: trip.elevationM ? `${trip.elevationM}` : "—", lab: "m ↑" },
              { val: `${trip._count.participations}/${trip.maxParticipants}`, lab: "osób" },
            ].map(({ val, lab }) => (
              <div key={lab} className="bg-gray-50 rounded-xl py-2 text-center border border-gray-100">
                <div className="text-sm font-black text-gray-900 tracking-tight leading-none">{val}</div>
                <div className="text-gray-400 font-bold leading-none mt-0.5" style={{ fontSize: "9px" }}>{lab}</div>
              </div>
            ))}
          </div>

          {/* Elevation chart */}
          <ElevationSpark seed={seed} />

          {/* Footer */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="flex gap-1.5">
              {myParticipationStatus === "ACCEPTED" && (
                <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">Dołączyłeś</span>
              )}
              {myParticipationStatus === "PENDING" && (
                <span className="text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full">Oczekuje</span>
              )}
            </div>
            <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
              isFull
                ? "bg-red-50 text-red-600 border border-red-100"
                : spotsWarning
                ? "bg-orange-50 text-orange-600 border border-orange-100"
                : "bg-emerald-50 text-emerald-700 border border-emerald-100"
            }`}>
              {isFull ? "Brak miejsc" : pluralizeSpots(spotsLeft)}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
