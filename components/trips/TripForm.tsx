"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Mountain, Car, Fuel, ChevronDown, ChevronUp, MapPin, Users, Calendar, ArrowUp, Ruler, Clock, Info, Navigation } from "lucide-react"
import toast from "react-hot-toast"
import { DIFFICULTY_MAP, PACE_MAP } from "@/types"
import { cn } from "@/lib/utils"

interface TripFormData {
  name: string
  description: string
  routeDetails: string
  tripDate: string
  maxParticipants: number
  difficulty: number
  pace: number
  hasCar: boolean
  fuelSplit: boolean
  meetingPoint: string
  distanceKm: string
  elevationM: string
  carpoolFrom: string
  carpoolSeats: number
  carpoolDepartureTime: string
  carpoolNotes: string
}

const PACE_CLEAN_LABELS: Record<number, { label: string; desc: string }> = {
  1: { label: "Spokojne", desc: "Dużo przerw, zdjęcia, widoki" },
  2: { label: "Standardowe", desc: "Zgodnie z czasami mapy" },
  3: { label: "Szybkie", desc: "Mało przerw, sprawne tempo" },
  4: { label: "Biegowe", desc: "Styl trail running" },
}

export function TripForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [form, setForm] = useState<TripFormData>({
    name: "", description: "", routeDetails: "", tripDate: "",
    maxParticipants: 8, difficulty: 2, pace: 2,
    hasCar: false, fuelSplit: false, meetingPoint: "",
    distanceKm: "", elevationM: "",
    carpoolFrom: "", carpoolSeats: 3, carpoolDepartureTime: "", carpoolNotes: "",
  })

  const set = (key: keyof TripFormData, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.tripDate) { toast.error("Wypełnij wymagane pola"); return }
    setLoading(true)
    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          tripDate: new Date(form.tripDate).toISOString(),
          maxParticipants: Number(form.maxParticipants),
          difficulty: Number(form.difficulty),
          pace: Number(form.pace),
          distanceKm: form.distanceKm ? parseFloat(form.distanceKm) : undefined,
          elevationM: form.elevationM ? parseInt(form.elevationM) : undefined,
        }),
      })
      if (!res.ok) { const err = await res.json(); throw new Error(err.error ?? "Wystąpił błąd") }
      const trip = await res.json()
      toast.success("Trasa dodana!")
      router.push(`/trips/${trip.id}`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Wystąpił błąd")
    } finally { setLoading(false) }
  }

  const inputCls = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 focus:bg-white transition-all font-medium text-sm"
  const labelCls = "block text-sm font-bold text-gray-700 mb-1.5"
  const sectionCls = "bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5"

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Basic info */}
      <div className={sectionCls}>
        <h2 className="text-gray-900 font-black text-base flex items-center gap-2 tracking-tight">
          <Mountain size={17} className="text-forest-600" /> Podstawowe informacje
        </h2>

        <div>
          <label className={labelCls}>Nazwa trasy *</label>
          <input className={inputCls} placeholder="np. Rysy przez Morskie Oko" value={form.name}
            onChange={(e) => set("name", e.target.value)} required maxLength={120} />
        </div>

        <div>
          <label className={labelCls}>Opis</label>
          <textarea className={cn(inputCls, "resize-none")} rows={3}
            placeholder="Opisz wycieczkę — punkt startowy, plan dnia, co zabrać..."
            value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={1000} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls + " flex items-center gap-1.5"}><Calendar size={13} /> Data wycieczki *</label>
            <input type="date" className={inputCls} min={new Date().toISOString().split("T")[0]}
              value={form.tripDate} onChange={(e) => set("tripDate", e.target.value)} required />
          </div>
          <div>
            <label className={labelCls + " flex items-center gap-1.5"}>
              <Users size={13} /> Max. uczestników: <span className="text-forest-600">{form.maxParticipants}</span>
            </label>
            <input type="range" min={2} max={30} step={1} className="w-full accent-forest-600 mt-3"
              value={form.maxParticipants} onChange={(e) => set("maxParticipants", parseInt(e.target.value))} />
            <div className="flex justify-between text-xs text-gray-400 font-semibold mt-1"><span>2</span><span>30</span></div>
          </div>
        </div>

        <div>
          <label className={labelCls + " flex items-center gap-1.5"}><MapPin size={13} /> Punkt zbiórki</label>
          <input className={inputCls} placeholder="np. Parking Palenica Białczańska, godz. 6:00"
            value={form.meetingPoint} onChange={(e) => set("meetingPoint", e.target.value)} />
        </div>
      </div>

      {/* Difficulty */}
      <div className={sectionCls}>
        <h2 className="text-gray-900 font-black text-base tracking-tight">Poziom trudności</h2>
        <div className="grid grid-cols-2 gap-3">
          {([1, 2, 3, 4] as const).map((level) => {
            const d = DIFFICULTY_MAP[level]
            const active = form.difficulty === level
            const borderColors: Record<number, string> = {
              1: "border-emerald-500 bg-emerald-50",
              2: "border-blue-500 bg-blue-50",
              3: "border-orange-500 bg-orange-50",
              4: "border-red-500 bg-red-50",
            }
            return (
              <button key={level} type="button" onClick={() => set("difficulty", level)}
                className={cn("p-4 rounded-xl border-2 text-left transition-all",
                  active ? borderColors[level] : "border-gray-200 hover:border-gray-300 bg-white")}>
                <div className={cn("text-sm font-black mb-1 tracking-tight", active ? d.color : "text-gray-700")}>{d.label}</div>
                <div className="text-xs text-gray-500 leading-snug font-medium">{d.description}</div>
                <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${d.barColor}`} style={{ width: `${level * 25}%` }} />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Pace */}
      <div className={sectionCls}>
        <h2 className="text-gray-900 font-black text-base tracking-tight">Tempo marszu</h2>
        <div className="grid grid-cols-2 gap-3">
          {([1, 2, 3, 4] as const).map((level) => {
            const p = PACE_CLEAN_LABELS[level]
            const active = form.pace === level
            return (
              <button key={level} type="button" onClick={() => set("pace", level)}
                className={cn("p-4 rounded-xl border-2 text-left transition-all",
                  active ? "border-forest-500 bg-forest-50" : "border-gray-200 hover:border-gray-300 bg-white")}>
                <div className={cn("text-sm font-black mb-0.5 tracking-tight", active ? "text-forest-700" : "text-gray-700")}>{p.label}</div>
                <div className="text-xs text-gray-500 leading-snug font-medium">{p.desc}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── CARPOOL SECTION ── */}
      <div className={cn(
        "rounded-2xl border-2 transition-all duration-300 overflow-hidden",
        form.hasCar ? "border-blue-400 shadow-sm shadow-blue-100" : "border-gray-200"
      )}>
        {/* Toggle header */}
        <div className={cn("p-6", form.hasCar ? "bg-blue-50" : "bg-white")}>
          <label className="flex items-start gap-4 cursor-pointer">
            <div className="relative mt-0.5 shrink-0">
              <input type="checkbox" className="sr-only peer" checked={form.hasCar}
                onChange={(e) => set("hasCar", e.target.checked)} />
              <div className="w-12 h-6 bg-gray-200 rounded-full peer-checked:bg-blue-500 transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Car size={17} className={form.hasCar ? "text-blue-600" : "text-gray-400"} />
                <span className={cn("font-black text-base tracking-tight", form.hasCar ? "text-blue-900" : "text-gray-600")}>
                  Mam auto / oferuję podwózkę
                </span>
              </div>
              <p className="text-sm text-gray-500 font-medium mt-0.5">
                {form.hasCar ? "Uzupełnij szczegóły poniżej" : "Włącz aby dodać szczegóły carpoolingu"}
              </p>
            </div>
          </label>
        </div>

        {/* Expanded carpool form */}
        {form.hasCar && (
          <div className="bg-white border-t border-blue-100 px-6 pb-6 pt-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Navigation size={14} className="text-blue-500" />
              <span className="text-sm font-black text-blue-700 tracking-tight">Szczegóły carpoolingu</span>
            </div>

            {/* Fuel split */}
            <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className="relative shrink-0">
                <input type="checkbox" className="sr-only peer" checked={form.fuelSplit}
                  onChange={(e) => set("fuelSplit", e.target.checked)} />
                <div className="w-10 h-5 bg-gray-200 rounded-full peer-checked:bg-forest-600 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
              <Fuel size={14} className={form.fuelSplit ? "text-forest-600" : "text-gray-400"} />
              <div>
                <span className="text-sm font-bold text-gray-800">Dzielony koszt paliwa</span>
                <p className="text-xs text-gray-500 font-medium">Pasażerowie partycypują w koszcie przejazdu</p>
              </div>
            </label>

            {/* From */}
            <div>
              <label className={labelCls + " flex items-center gap-1.5 text-gray-600"}>
                <MapPin size={12} className="text-blue-500" /> Skąd jadę *
              </label>
              <input className={inputCls} placeholder="np. Kraków — Galeria Krakowska, parking P1"
                value={form.carpoolFrom} onChange={(e) => set("carpoolFrom", e.target.value)} maxLength={200} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Seats */}
              <div>
                <label className={labelCls + " flex items-center gap-1.5 text-gray-600"}>
                  <Users size={12} className="text-blue-500" /> Wolne miejsca: <span className="text-blue-600 font-black">{form.carpoolSeats}</span>
                </label>
                <input type="range" min={1} max={8} step={1} className="w-full accent-blue-500 mt-2"
                  value={form.carpoolSeats} onChange={(e) => set("carpoolSeats", parseInt(e.target.value))} />
                <div className="flex justify-between text-xs text-gray-400 font-semibold mt-1"><span>1</span><span>8</span></div>
              </div>

              {/* Departure time */}
              <div>
                <label className={labelCls + " flex items-center gap-1.5 text-gray-600"}>
                  <Clock size={12} className="text-blue-500" /> Godzina wyjazdu
                </label>
                <input type="time" className={inputCls} value={form.carpoolDepartureTime}
                  onChange={(e) => set("carpoolDepartureTime", e.target.value)} />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className={labelCls + " flex items-center gap-1.5 text-gray-600"}>
                <Info size={12} className="text-blue-500" /> Informacje dla pasażerów
              </label>
              <textarea className={cn(inputCls, "resize-none")} rows={3}
                placeholder="np. Mam SUV, bagażnik ograniczony. Dzwonię 15 min przed odjazdem. Wymagany punktualność."
                value={form.carpoolNotes} onChange={(e) => set("carpoolNotes", e.target.value)} maxLength={500} />
            </div>

            <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-xl p-3.5">
              <Car size={15} className="text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 font-semibold leading-relaxed">
                Szczegóły carpoolingu będą widoczne na stronie wycieczki. Finalne ustalenia przez czat grupowy po akceptacji uczestników.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Advanced details */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <button type="button" onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center justify-between w-full p-6 text-left hover:bg-gray-50 transition-colors">
          <span className="text-gray-700 font-bold text-sm">Szczegóły trasy (opcjonalne)</span>
          {showAdvanced ? <ChevronUp size={17} className="text-gray-400" /> : <ChevronDown size={17} className="text-gray-400" />}
        </button>

        {showAdvanced && (
          <div className="px-6 pb-6 space-y-4 border-t border-gray-100 pt-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls + " flex items-center gap-1.5 text-gray-600"}><Ruler size={12} /> Dystans (km)</label>
                <input type="number" step="0.1" min="0" className={inputCls} placeholder="np. 12.5"
                  value={form.distanceKm} onChange={(e) => set("distanceKm", e.target.value)} />
              </div>
              <div>
                <label className={labelCls + " flex items-center gap-1.5 text-gray-600"}><ArrowUp size={12} /> Przewyższenie (m)</label>
                <input type="number" min="0" className={inputCls} placeholder="np. 900"
                  value={form.elevationM} onChange={(e) => set("elevationM", e.target.value)} />
              </div>
            </div>
            <div>
              <label className={labelCls + " text-gray-600"}>Szczegółowy opis trasy</label>
              <textarea className={cn(inputCls, "resize-none")} rows={4}
                placeholder="Link do śladu GPX, opis odcinków, ostrzeżenia techniczne..."
                value={form.routeDetails} onChange={(e) => set("routeDetails", e.target.value)} maxLength={2000} />
            </div>
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={() => router.back()}
          className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-600 hover:text-gray-900 hover:border-gray-300 transition-colors font-bold text-sm">
          Anuluj
        </button>
        <button type="submit" disabled={loading}
          className="flex-1 bg-forest-600 hover:bg-forest-700 disabled:opacity-50 text-white font-black py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-sm tracking-tight">
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Zapisywanie...</>
          ) : "Dodaj trasę"}
        </button>
      </div>
    </form>
  )
}
