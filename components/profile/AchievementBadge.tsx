"use client"

import React, { useState } from "react"
import { Check, Lock } from "lucide-react"
import toast from "react-hot-toast"
import { cn } from "@/lib/utils"

interface Achievement {
  id: string
  name: string
  slug: string
  elevationM: number | null
  difficulty: string | null
  region: string | null
  iconEmoji: string | null
  completed: boolean
  completedAt?: string | null
}

interface AchievementBadgeProps {
  achievement: Achievement
  onToggle?: () => void
}

export function AchievementBadge({ achievement, onToggle }: AchievementBadgeProps) {
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    try {
      // POST to earn, DELETE to remove
      const res = await fetch("/api/achievements", {
        method: achievement.completed ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ achievementId: achievement.id }),
      })
      if (!res.ok) throw new Error()
      toast.success(
        achievement.completed ? "Usunięto z osiągnięć" : "Szczyt zdobyty! 🎉"
      )
      onToggle?.()
    } catch {
      toast.error("Wystąpił błąd")
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={cn(
        "relative flex items-center gap-3 p-3 rounded-xl border text-left w-full transition-all",
        achievement.completed
          ? "bg-forest-50 border-forest-200 hover:border-forest-300"
          : "bg-white border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100"
      )}
    >
      <div
        className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0",
          achievement.completed ? "bg-forest-50" : "bg-slate-100"
        )}
      >
        {achievement.completed ? (
          achievement.iconEmoji ?? "🏔️"
        ) : (
          <Lock size={16} className="text-slate-400" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-sm font-semibold truncate",
              achievement.completed ? "text-forest-800" : "text-slate-600"
            )}
          >
            {achievement.name}
          </span>
          {achievement.elevationM && (
            <span className="text-xs text-slate-400 shrink-0">
              {achievement.elevationM} m
            </span>
          )}
        </div>
        {achievement.region && (
          <span className="text-xs text-slate-400">{achievement.region}</span>
        )}
      </div>

      {achievement.completed && (
        <div className="shrink-0 w-6 h-6 rounded-full bg-forest-600 flex items-center justify-center">
          <Check size={13} className="text-white" strokeWidth={3} />
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 bg-white/60 rounded-xl flex items-center justify-center">
          <span className="w-4 h-4 border-2 border-forest-600/30 border-t-forest-600 rounded-full animate-spin" />
        </div>
      )}
    </button>
  )
}

export function AchievementGrid({
  achievements,
  onToggle,
}: {
  achievements: Achievement[]
  onToggle?: () => void
}) {
  const completed = achievements.filter((a: Achievement) => a.completed)
  const remaining = achievements.filter((a: Achievement) => !a.completed)

  if (achievements.length === 0) return null

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-forest-600 rounded-full transition-all duration-500"
            style={{
              width: `${(completed.length / achievements.length) * 100}%`,
            }}
          />
        </div>
        <span className="text-sm font-semibold text-slate-700 shrink-0">
          {completed.length} / {achievements.length}
        </span>
      </div>

      {completed.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Zdobyte
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {completed.map((a: Achievement) => (
              <AchievementBadge key={a.id} achievement={a} onToggle={onToggle} />
            ))}
          </div>
        </div>
      )}

      {remaining.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Do zdobycia
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {remaining.map((a: Achievement) => (
              <AchievementBadge key={a.id} achievement={a} onToggle={onToggle} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
