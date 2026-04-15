"use client"

import React, { useState } from "react"
import { Thermometer, Wind, AlertTriangle, CheckCircle, CloudSnow, MapPin, Droplets } from "lucide-react"
import type { WeatherData } from "@/types"

export const WEATHER_STATIONS = [
  {
    id: "kasprowy",
    name: "Kasprowy Wierch",
    elevation: "1991 m",
    region: "Tatry Wysokie",
    img: "https://images.unsplash.com/photo-1476611338391-6f395a0dd82e?w=600&q=75",
    tempOffset: 0, windOffset: 0, snowOffset: 0,
  },
  {
    id: "rysy",
    name: "Rysy",
    elevation: "2503 m",
    region: "Tatry Wysokie",
    img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=75",
    tempOffset: -3, windOffset: 15, snowOffset: 25,
  },
  {
    id: "swinica",
    name: "Świnica",
    elevation: "2301 m",
    region: "Tatry Wysokie",
    img: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=600&q=75",
    tempOffset: -2, windOffset: 10, snowOffset: 18,
  },
  {
    id: "giewont",
    name: "Giewont",
    elevation: "1894 m",
    region: "Tatry Zachodnie",
    img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=75",
    tempOffset: 1, windOffset: -5, snowOffset: -8,
  },
  {
    id: "morskie",
    name: "Morskie Oko",
    elevation: "1395 m",
    region: "Tatry Wysokie",
    img: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=75",
    tempOffset: 2, windOffset: -8, snowOffset: -5,
  },
  {
    id: "zakopane",
    name: "Zakopane",
    elevation: "857 m",
    region: "Podtatrze",
    img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=75",
    tempOffset: 7, windOffset: -22, snowOffset: -25,
  },
  {
    id: "koscielec",
    name: "Kościelec",
    elevation: "2155 m",
    region: "Tatry Wysokie",
    img: "https://images.unsplash.com/photo-1522163182402-834f871fd851?w=600&q=75",
    tempOffset: -1, windOffset: 8, snowOffset: 12,
  },
  {
    id: "orla",
    name: "Orla Perć",
    elevation: "2250 m",
    region: "Tatry Wysokie",
    img: "https://images.unsplash.com/photo-1628414630588-c2f7a26ebba4?w=600&q=75",
    tempOffset: -2, windOffset: 12, snowOffset: 20,
  },
  {
    id: "czerwone",
    name: "Czerwone Wierchy",
    elevation: "2122 m",
    region: "Tatry Zachodnie",
    img: "https://images.unsplash.com/photo-1469521669194-babb45599def?w=600&q=75",
    tempOffset: -1, windOffset: 6, snowOffset: 10,
  },
  {
    id: "bukowina",
    name: "Bukowina Tatrzańska",
    elevation: "900 m",
    region: "Podtatrze",
    img: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=600&q=75",
    tempOffset: 6, windOffset: -20, snowOffset: -20,
  },
]

const AV_LABELS: Record<number, { label: string; color: string; bg: string; border: string }> = {
  1: { label: "Niskie", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" },
  2: { label: "Umiarkowane", color: "text-yellow-700", bg: "bg-yellow-50", border: "border-yellow-200" },
  3: { label: "Znaczne", color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200" },
  4: { label: "Wysokie", color: "text-red-700", bg: "bg-red-50", border: "border-red-200" },
  5: { label: "Bardzo wysokie", color: "text-red-900", bg: "bg-red-100", border: "border-red-300" },
}

interface Props {
  mainWeather: WeatherData
}

export function WeatherStationsWidget({ mainWeather }: Props) {
  const [selected, setSelected] = useState("kasprowy")
  const av = AV_LABELS[mainWeather.avalancheLevel] ?? AV_LABELS[1]
  const currentStation = WEATHER_STATIONS.find(s => s.id === selected) ?? WEATHER_STATIONS[0]
  
  const temp = Math.round(mainWeather.temperature + currentStation.tempOffset)
  const wind = Math.max(0, Math.round(mainWeather.windSpeed + currentStation.windOffset))
  const snow = Math.max(0, Math.round(mainWeather.snowDepthCm + currentStation.snowOffset))
  const feelsLike = Math.round(temp - (wind > 10 ? (wind * 0.15) : 0))

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Station tabs - scrollable */}
      <div className="flex overflow-x-auto scrollbar-hide border-b border-gray-100 bg-gray-50/50">
        {WEATHER_STATIONS.map((station) => (
          <button
            key={station.id}
            onClick={() => setSelected(station.id)}
            className={`flex-shrink-0 flex flex-col items-center gap-0.5 px-4 py-3 text-sm transition-all border-b-2 ${
              selected === station.id
                ? "border-forest-600 text-forest-700 bg-white font-black"
                : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-100 font-semibold"
            }`}
          >
            <span className="whitespace-nowrap text-xs">{station.name}</span>
            <span className="text-xs font-semibold text-gray-400">{station.elevation}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 md:grid-cols-5">
        {/* Photo */}
        <div className="relative h-48 md:h-auto md:col-span-2">
          <div
            className="absolute inset-0 bg-cover bg-center bg-gray-300"
            style={{ backgroundImage: `url('${currentStation.img}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <p className="text-white font-black text-lg tracking-tight leading-tight">{currentStation.name}</p>
            <p className="text-white/70 text-sm font-semibold">{currentStation.region}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin size={11} className="text-emerald-400" />
              <span className="text-emerald-400 text-xs font-bold">{currentStation.elevation}</span>
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="p-5 md:col-span-3">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1">
                <Thermometer size={13} className="text-blue-500" />
                <span className="text-xs text-blue-700 font-bold uppercase tracking-wide">Temperatura</span>
              </div>
              <p className="text-2xl font-black text-gray-900">{temp}°C</p>
              <p className="text-xs text-gray-500 font-medium">odcz. {feelsLike}°C</p>
            </div>

            <div className="bg-gray-50 border border-gray-100 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1">
                <Wind size={13} className="text-gray-500" />
                <span className="text-xs text-gray-600 font-bold uppercase tracking-wide">Wiatr</span>
              </div>
              <p className="text-2xl font-black text-gray-900">{wind}</p>
              <p className="text-xs text-gray-500 font-medium">km/h · porywy {Math.round(wind * 1.35)}</p>
            </div>

            <div className="bg-sky-50 border border-sky-100 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1">
                <CloudSnow size={13} className="text-sky-500" />
                <span className="text-xs text-sky-700 font-bold uppercase tracking-wide">Śnieg</span>
              </div>
              <p className="text-2xl font-black text-gray-900">{snow}</p>
              <p className="text-xs text-gray-500 font-medium">cm pokrywy</p>
            </div>

            <div className={`${av.bg} border ${av.border} rounded-xl p-3.5`}>
              <div className="flex items-center gap-1.5 mb-1">
                {mainWeather.avalancheLevel >= 3
                  ? <AlertTriangle size={13} className="text-orange-500" />
                  : <CheckCircle size={13} className="text-emerald-500" />}
                <span className={`text-xs font-bold uppercase tracking-wide ${av.color}`}>Lawiny</span>
              </div>
              <p className={`text-2xl font-black ${av.color}`}>{mainWeather.avalancheLevel}/5</p>
              <p className={`text-xs font-bold ${av.color}`}>{av.label}</p>
            </div>
          </div>

          <div className={`flex items-start gap-2.5 p-3 rounded-xl border ${
            mainWeather.avalancheLevel >= 3
              ? "bg-orange-50 border-orange-100"
              : "bg-emerald-50 border-emerald-100"
          }`}>
            {mainWeather.avalancheLevel >= 3
              ? <AlertTriangle size={14} className="text-orange-500 shrink-0 mt-0.5" />
              : <CheckCircle size={14} className="text-emerald-500 shrink-0 mt-0.5" />}
            <p className={`text-xs font-semibold leading-relaxed ${
              mainWeather.avalancheLevel >= 3 ? "text-orange-800" : "text-emerald-800"
            }`}>
              {mainWeather.trailConditions}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
