"use client"
import React, { useState } from "react"
import toast from "react-hot-toast"
import { Check, ChevronDown, ChevronUp, Mountain } from "lucide-react"

interface Achievement {
  id: string
  name: string
  slug: string
  description: string | null
  elevationM: number | null
  difficulty: string | null
  region: string | null
  iconEmoji: string | null
}

interface Props {
  byRegion: Record<string, Achievement[]>
  earnedIds: string[]
  userId: string
}

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "text-green-600 bg-green-50",
  moderate: "text-blue-600 bg-blue-50",
  hard: "text-orange-600 bg-orange-50",
  expert: "text-red-600 bg-red-50",
}

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Łatwy",
  moderate: "Średni",
  hard: "Trudny",
  expert: "Ekspert",
}

export function AchievementChecklist({ byRegion, earnedIds, userId }: Props) {
  const [earned, setEarned] = useState<Set<string>>(new Set(earnedIds))
  const [loading, setLoading] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  async function toggleAchievement(achievementId: string) {
    const isEarned = earned.has(achievementId)
    setLoading(achievementId)

    try {
      const res = await fetch("/api/achievements", {
        method: isEarned ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ achievementId }),
      })
      if (!res.ok) throw new Error()

      setEarned((prev: Set<string>) => {
        const next = new Set(prev)
        isEarned ? next.delete(achievementId) : next.add(achievementId)
        return next
      })

      toast.success(isEarned ? "Usunięto z osiągnięć" : "Szczyt zdobyty! 🏔️")
    } catch {
      toast.error("Błąd zapisu")
    } finally {
      setLoading(null)
    }
  }

  function toggleRegion(region: string) {
    setCollapsed((prev) => {
      const next = new Set(prev)
      next.has(region) ? next.delete(region) : next.add(region)
      return next
    })
  }

  return (
    <div className="space-y-4">
      {Object.entries(byRegion).map(([region, achievements]) => {
        const regionEarned = achievements.filter((a) => earned.has(a.id)).length
        const isCollapsed = collapsed.has(region)

        return (
          <div key={region} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden p-0">
            {/* Region header */}
            <button
              onClick={() => toggleRegion(region)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Mountain size={18} className="text-forest-500" />
                <span className="font-semibold text-gray-900">{region}</span>
                <span className="badge bg-forest-50 text-forest-700">
                  {regionEarned} / {achievements.length}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {/* Progress bar */}
                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                  <div
                    className="h-full bg-forest-600 rounded-full transition-all"
                    style={{ width: `${(regionEarned / achievements.length) * 100}%` }}
                  />
                </div>
                {isCollapsed ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronUp size={16} className="text-gray-400" />}
              </div>
            </button>

            {/* Achievement list */}
            {!isCollapsed && (
              <div className="border-t border-gray-100">
                {achievements.map((achievement, idx) => {
                  const isEarned = earned.has(achievement.id)
                  const isLoading = loading === achievement.id

                  return (
                    <div
                      key={achievement.id}
                      className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${
                        idx < achievements.length - 1 ? "border-b border-slate-50" : ""
                      } ${isEarned ? "bg-forest-50/50" : "hover:bg-gray-50"}`}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => toggleAchievement(achievement.id)}
                        disabled={isLoading}
                        className={`shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                          isEarned
                            ? "bg-forest-600 border-forest-600"
                            : "border-slate-300 hover:border-forest-400"
                        } ${isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                      >
                        {isEarned && <Check size={13} className="text-white" strokeWidth={3} />}
                      </button>

                      {/* Emoji + info */}
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-xl">{achievement.iconEmoji ?? "⛰️"}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-semibold text-sm ${isEarned ? "text-forest-700" : "text-gray-800"}`}>
                              {achievement.name}
                            </span>
                            {achievement.elevationM && (
                              <span className="text-xs text-gray-400">{achievement.elevationM} m n.p.m.</span>
                            )}
                          </div>
                          {achievement.description && (
                            <p className="text-xs text-slate-500 truncate mt-0.5">{achievement.description}</p>
                          )}
                        </div>
                      </div>

                      {/* Difficulty badge */}
                      {achievement.difficulty && (
                        <span className={`badge text-xs shrink-0 hidden sm:inline-flex ${DIFFICULTY_COLORS[achievement.difficulty] ?? "text-slate-600 bg-slate-100"}`}>
                          {DIFFICULTY_LABELS[achievement.difficulty] ?? achievement.difficulty}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
