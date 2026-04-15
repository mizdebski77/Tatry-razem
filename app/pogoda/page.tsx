import { getWeatherData } from "@/lib/weather"
import { WeatherStationsWidget } from "@/components/weather/WeatherStationsWidget"
import { AvalancheAlert } from "@/components/weather/AvalancheAlert"
import { AlertTriangle, ExternalLink, RefreshCw, Thermometer, Wind, Droplets, Gauge } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Pogoda & Warunki" }
export const revalidate = 1800

export default async function WeatherPage() {
  const weather = await getWeatherData()

  return (
    <div className="bg-[#f5f5f0] min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">TOPR · IMGW</p>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Pogoda & Warunki</h1>
          <div className="flex items-center gap-2 text-gray-400 text-sm font-medium mt-1">
            <RefreshCw size={12} />
            <span>Dane IMGW · aktualizacja co 30 min · {weather.updatedAt}</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* Warnings */}
        {weather.warnings.length > 0 && (
          <div className="space-y-2">
            {weather.warnings.map((w: string, i: number) => (
              <div key={i} className="flex items-start gap-3 bg-orange-50 border border-orange-200 rounded-2xl px-5 py-4 shadow-sm">
                <AlertTriangle size={17} className="text-orange-500 shrink-0 mt-0.5" />
                <p className="text-orange-800 font-bold text-sm">{w}</p>
              </div>
            ))}
          </div>
        )}

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Thermometer, label: "Temperatura", value: `${weather.temperature}°C`, sub: `odcz. ${weather.feelsLike}°C`, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
            { icon: Wind, label: "Wiatr", value: `${weather.windSpeed} km/h`, sub: `porywy ${weather.windGust} km/h`, color: "text-gray-600", bg: "bg-gray-50", border: "border-gray-200" },
            { icon: Gauge, label: "Ciśnienie", value: `${weather.pressure} hPa`, sub: "atmosferyczne", color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100" },
            { icon: Droplets, label: "Wilgotność", value: `${weather.humidity}%`, sub: "względna", color: "text-teal-600", bg: "bg-teal-50", border: "border-teal-100" },
          ].map(({ icon: Icon, label, value, sub, color, bg, border }) => (
            <div key={label} className={`${bg} border ${border} rounded-2xl p-5 shadow-sm`}>
              <Icon size={18} className={`${color} mb-2`} />
              <p className={`text-2xl font-black tracking-tight ${color}`}>{value}</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{sub}</p>
              <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-wide">{label}</p>
            </div>
          ))}
        </div>

        {/* Stations widget — 10 locations */}
        <div>
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">Wybierz lokalizację</p>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Warunki na szlakach</h2>
            </div>
          </div>
          <WeatherStationsWidget mainWeather={weather} />
        </div>

        {/* Avalanche + trail conditions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight mb-3">Komunikat lawinowy</h2>
            <AvalancheAlert level={weather.avalancheLevel} description={weather.avalancheDescription} />
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="text-xl font-black text-gray-900 tracking-tight mb-3">Stan szlaków</h2>
            <p className="text-gray-600 font-medium leading-relaxed mb-4">{weather.trailConditions}</p>
            {weather.snowDepthCm > 0 && (
              <div className="flex items-center gap-2 text-sky-600 font-bold text-sm bg-sky-50 border border-sky-100 rounded-xl p-3">
                ❄️ Pokrywa śnieżna: ok. {weather.snowDepthCm} cm (Kasprowy Wierch)
              </div>
            )}
          </div>
        </div>

        {/* Avalanche scale */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4">Skala zagrożenia lawinowego EAWS</h2>
          <div className="space-y-2">
            {[
              { level: 1, label: "Niskie", color: "bg-emerald-500", desc: "Stabilna pokrywa. Lawiny możliwe tylko przy dużym dodatkowym obciążeniu." },
              { level: 2, label: "Umiarkowane", color: "bg-yellow-400", desc: "Na stromych stokach możliwe wywoływanie lawin. Zalecana ostrożność." },
              { level: 3, label: "Znaczne", color: "bg-orange-500", desc: "Na wielu stromych stokach możliwe lawiny. Doświadczeni taternicy muszą zachować ostrożność." },
              { level: 4, label: "Wysokie", color: "bg-red-500", desc: "Możliwe samoistne zejście licznych lawin. Zalecamy pozostanie w dolinie." },
              { level: 5, label: "Bardzo wysokie", color: "bg-red-900", desc: "Rozległe samoistne lawiny. Bezwzględny zakaz wychodzenia w wyższe partie Tatr." },
            ].map(({ level, label, color, desc }) => (
              <div key={level} className={`flex gap-3 p-3 rounded-xl transition-colors ${weather.avalancheLevel === level ? "bg-gray-100 ring-2 ring-gray-300" : "hover:bg-gray-50"}`}>
                <div className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${color}`} />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-sm text-gray-900 tracking-tight">{level}/5 — {label}</span>
                    {weather.avalancheLevel === level && (
                      <span className="badge bg-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded-full font-bold">Aktualnie</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 font-medium">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* External links */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4">Oficjalne źródła</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { name: "TOPR", desc: "Tatrzańskie Ochotnicze Pogotowie Ratunkowe", url: "https://topr.pl" },
              { name: "IMGW", desc: "Dane meteorologiczne dla Tatr", url: "https://pogodynka.pl" },
              { name: "Lawiny.pl", desc: "Komunikaty lawinowe TOPR", url: "https://lawiny.topr.pl" },
            ].map(({ name, desc, url }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer"
                className="flex items-start gap-2.5 p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-forest-300 hover:bg-forest-50 transition-colors group">
                <ExternalLink size={14} className="text-gray-400 group-hover:text-forest-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-black text-sm text-gray-900 tracking-tight">{name}</p>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">{desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
