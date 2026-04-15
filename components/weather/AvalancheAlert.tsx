import { AlertTriangle, CheckCircle, Shield } from "lucide-react"

interface Props {
  level: 1 | 2 | 3 | 4 | 5
  description: string
}

const LEVELS = {
  1: { label: "Niskie", color: "text-emerald-700 bg-emerald-50 border-emerald-200", bar: "bg-green-500", icon: CheckCircle, iconColor: "text-green-500" },
  2: { label: "Umiarkowane", color: "text-yellow-800 bg-yellow-50 border-yellow-200", bar: "bg-yellow-400", icon: Shield, iconColor: "text-yellow-500" },
  3: { label: "Znaczne", color: "text-orange-800 bg-orange-50 border-orange-300", bar: "bg-orange-500", icon: AlertTriangle, iconColor: "text-orange-500" },
  4: { label: "Wysokie", color: "text-red-800 bg-red-50 border-red-300", bar: "bg-red-500", icon: AlertTriangle, iconColor: "text-red-600" },
  5: { label: "Bardzo wysokie", color: "text-red-900 bg-red-100 border-red-300", bar: "bg-red-900", icon: AlertTriangle, iconColor: "text-red-900" },
} as const

export function AvalancheAlert({ level, description }: Props) {
  const config = LEVELS[level]
  const Icon = config.icon

  return (
    <div className={`rounded-2xl border p-5 ${config.color}`}>
      <div className="flex items-center gap-3 mb-3">
        <Icon size={22} className={config.iconColor} />
        <div>
          <p className="font-bold text-base">Poziom {level}/5 — {config.label}</p>
        </div>
      </div>

      {/* Visual level indicator */}
      <div className="flex gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`h-2 flex-1 rounded-full transition-all ${n <= level ? config.bar : "bg-white/50"}`}
          />
        ))}
      </div>

      <p className="text-sm leading-relaxed opacity-90">{description}</p>

      {level >= 3 && (
        <div className="mt-4 pt-3 border-t border-current/20">
          <p className="text-sm font-semibold">
            {level === 3 && "⚠️ Zachowaj szczególną ostrożność na stromych stokach"}
            {level === 4 && "🚫 Zalecamy rezygnację z wyjść w teren lawiniasty"}
            {level === 5 && "🚫 Bezwzględny zakaz wychodzenia w wyższe partie Tatr"}
          </p>
        </div>
      )}
    </div>
  )
}
