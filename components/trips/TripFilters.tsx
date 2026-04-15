"use client"
import React, { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { DIFFICULTY_MAP } from "@/types"
import { Car, RotateCcw, ChevronDown, ChevronUp, Mountain, Clock, Users, MapPin } from "lucide-react"

const PACE_OPTIONS = [
  { value: "1", label: "Spokojne", desc: "Dużo przerw i zdjęć" },
  { value: "2", label: "Standardowe", desc: "Czasy z mapy" },
  { value: "3", label: "Szybkie", desc: "Mało przerw" },
  { value: "4", label: "Biegowe", desc: "Trail running" },
]

const DURATION_OPTIONS = [
  { value: "half", label: "Pół dnia", desc: "< 4h" },
  { value: "full", label: "Cały dzień", desc: "4–8h" },
  { value: "long", label: "Długa", desc: "> 8h" },
]

const DISTANCE_OPTIONS = [
  { value: "5", label: "Do 5 km" },
  { value: "10", label: "5–10 km" },
  { value: "20", label: "10–20 km" },
  { value: "99", label: "Powyżej 20 km" },
]

const REGION_OPTIONS = [
  { value: "wysokie", label: "Tatry Wysokie" },
  { value: "zachodnie", label: "Tatry Zachodnie" },
  { value: "slowackie", label: "Tatry Słowackie" },
  { value: "podhale", label: "Podhale" },
]

interface TripFiltersProps {
  currentFilters: {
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
}

export function TripFilters({ currentFilters }: TripFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [showMore, setShowMore] = useState(false)

  function updateFilter(key: string, value: string | null) {
    const params = new URLSearchParams()
    const current: Record<string, string> = {}
    Object.entries(currentFilters).forEach(([k, v]) => { if (v) current[k] = v })
    if (value === null) delete current[key]
    else current[key] = value
    Object.entries(current).forEach(([k, v]) => { if (v) params.set(k, v) })
    router.push(`${pathname}?${params.toString()}`)
  }

  function clearAll() { router.push(pathname) }

  const activeCount = Object.values(currentFilters).filter(Boolean).length
  const hasFilters = activeCount > 0

  const activeCls = "border-forest-500 bg-forest-50 text-forest-700 font-bold"
  const inactiveCls = "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
  const btnCls = (active: boolean) => `w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-all ${active ? activeCls : inactiveCls}`

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-black text-gray-900 tracking-tight text-sm flex items-center gap-2">
          Filtry {hasFilters && <span className="bg-forest-600 text-white text-xs font-black px-2 py-0.5 rounded-full">{activeCount}</span>}
        </h2>
        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-gray-400 hover:text-red-500 font-bold flex items-center gap-1 transition-colors">
            <RotateCcw size={11} /> Wyczyść
          </button>
        )}
      </div>

      {/* Difficulty */}
      <div>
        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
          <Mountain size={11} /> Trudność
        </h3>
        <div className="space-y-1.5">
          {([1, 2, 3, 4] as const).map((level) => {
            const d = DIFFICULTY_MAP[level]
            const active = currentFilters.difficulty === String(level)
            return (
              <button key={level} onClick={() => updateFilter("difficulty", active ? null : String(level))}
                className={btnCls(active)}>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${d.barColor}`} />
                  <span className="font-semibold">{d.label}</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5 ml-4 font-medium">{d.description}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Pace */}
      <div>
        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
          <Clock size={11} /> Tempo
        </h3>
        <div className="space-y-1.5">
          {PACE_OPTIONS.map(({ value, label, desc }) => {
            const active = currentFilters.pace === value
            return (
              <button key={value} onClick={() => updateFilter("pace", active ? null : value)}
                className={btnCls(active)}>
                <span className="font-semibold">{label}</span>
                <p className="text-xs text-gray-400 mt-0.5 font-medium">{desc}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Transport */}
      <div>
        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
          <Car size={11} /> Transport
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateFilter("hasCar", currentFilters.hasCar === "true" ? null : "true")}
            className={`${btnCls(currentFilters.hasCar === "true")} flex items-center gap-2`}>
            <Car size={13} /> Auto dostępne
          </button>
          <button
            onClick={() => updateFilter("fuelSplit", currentFilters.fuelSplit === "true" ? null : "true")}
            className={`${btnCls(currentFilters.fuelSplit === "true")} flex items-center gap-2`}>
            <span className="text-xs">⛽</span> Dzielone paliwo
          </button>
        </div>
      </div>

      {/* Date range */}
      <div>
        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Data</h3>
        <div className="space-y-1.5">
          <input type="date" min={new Date().toISOString().split("T")[0]}
            value={currentFilters.dateFrom ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFilter("dateFrom", e.target.value || null)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-forest-500 font-medium" />
          <input type="date"
            min={currentFilters.dateFrom ?? new Date().toISOString().split("T")[0]}
            value={currentFilters.dateTo ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFilter("dateTo", e.target.value || null)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-forest-500 font-medium" />
        </div>
      </div>

      {/* More filters toggle */}
      <button onClick={() => setShowMore(!showMore)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl transition-colors border border-dashed border-gray-200">
        <span>{showMore ? "Mniej filtrów" : "Więcej filtrów"}</span>
        {showMore ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {showMore && (
        <div className="space-y-5 pt-1 border-t border-gray-100">

          {/* Distance */}
          <div>
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              Dystans
            </h3>
            <div className="space-y-1.5">
              {DISTANCE_OPTIONS.map(({ value, label }) => {
                const active = currentFilters.maxDistance === value
                return (
                  <button key={value} onClick={() => updateFilter("maxDistance", active ? null : value)}
                    className={btnCls(active)}>
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Region */}
          <div>
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <MapPin size={11} /> Region
            </h3>
            <div className="space-y-1.5">
              {REGION_OPTIONS.map(({ value, label }) => {
                const active = currentFilters.region === value
                return (
                  <button key={value} onClick={() => updateFilter("region", active ? null : value)}
                    className={btnCls(active)}>
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Available spots */}
          <div>
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Users size={11} /> Miejsca
            </h3>
            <button
              onClick={() => updateFilter("spots", currentFilters.spots === "available" ? null : "available")}
              className={`${btnCls(currentFilters.spots === "available")} flex items-center gap-2`}>
              <Users size={13} /> Tylko z wolnymi miejscami
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
