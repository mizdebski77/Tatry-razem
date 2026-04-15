import { Wind, Thermometer, AlertTriangle, CloudSnow, Info } from "lucide-react"
import type { WeatherData } from "@/types"

const AVALANCHE_CONFIG: Record<number, { label: string; color: string; bg: string }> = {
  1: { label: "Niskie",         color: "text-green-700",  bg: "bg-green-100"  },
  2: { label: "Umiarkowane",    color: "text-yellow-700", bg: "bg-yellow-100" },
  3: { label: "Znaczne",        color: "text-orange-700", bg: "bg-orange-100" },
  4: { label: "Wysokie",        color: "text-red-700",    bg: "bg-red-100"    },
  5: { label: "Bardzo wysokie", color: "text-red-900",    bg: "bg-red-200"    },
}

export function WeatherWidget({ data }: { data: WeatherData }) {
  const av = AVALANCHE_CONFIG[data.avalancheLevel]
  const isAlert = data.avalancheLevel >= 3

  return (
    <div className={`rounded-2xl p-5 border ${isAlert ? "border-orange-200 bg-orange-50 shadow-sm" : "border-gray-100 bg-white shadow-sm"}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider font-bold">Warunki górskie</p>
        <p className="text-xs text-slate-400">{data.updatedAt}</p>
      </div>
      <p className="text-xs text-slate-400 mb-4">{data.stationName}</p>

      {/* Temp + Wind */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-start gap-2">
          <Thermometer size={18} className="text-blue-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-2xl font-black text-gray-900 tracking-tight leading-none">{data.temperature}°C</p>
            <p className="text-xs text-slate-500 mt-0.5">odcz. {data.feelsLike}°C</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Wind size={18} className="text-slate-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-2xl font-black text-gray-900 tracking-tight leading-none">{data.windSpeed}<span className="text-sm font-normal"> km/h</span></p>
            <p className="text-xs text-slate-500 mt-0.5">porywy {data.windGust} km/h</p>
          </div>
        </div>
      </div>

      {/* Snow */}
      {data.snowDepthCm > 0 && (
        <div className="flex items-center gap-2 mb-3 text-sm text-slate-600">
          <CloudSnow size={14} className="text-blue-400" />
          Pokrywa śniegu: <span className="font-medium">{data.snowDepthCm} cm</span>
        </div>
      )}

      {/* Avalanche level */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium mb-3 ${av.bg} ${av.color}`}>
        {isAlert && <AlertTriangle size={14} />}
        Zagrożenie lawinowe: {av.label} ({data.avalancheLevel}/5)
      </div>

      {/* Trail conditions */}
      <div className="flex items-start gap-2 text-xs text-slate-600">
        <Info size={13} className="text-slate-400 mt-0.5 shrink-0" />
        <span>{data.trailConditions}</span>
      </div>

      {/* Warnings */}
      {data.warnings.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {data.warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-orange-700 bg-orange-50 rounded-lg px-2.5 py-1.5">
              <AlertTriangle size={11} className="mt-0.5 shrink-0" />
              {w}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
