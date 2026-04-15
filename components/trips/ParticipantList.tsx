"use client"

import React, { useState } from "react"
import Image from "next/image"
import { Check, X, Clock, UserCheck, UserX } from "lucide-react"
import toast from "react-hot-toast"
import { formatDate } from "@/lib/utils"

interface Participant {
  id: string
  status: "PENDING" | "ACCEPTED" | "REJECTED"
  requestedAt: Date | string
  acceptedAt?: Date | string | null
  user: { id: string; name: string | null; image: string | null }
}

interface ParticipantListProps {
  tripId: string
  participants: Participant[]
  isOrganizer: boolean
  onUpdate?: () => void
}

function Avatar({ user }: { user: { name: string | null; image: string | null } }) {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt={user.name ?? ""}
        width={36}
        height={36}
        className="rounded-full"
      />
    )
  }
  return (
    <div className="w-9 h-9 rounded-full bg-forest-50 flex items-center justify-center text-forest-700 font-semibold text-sm">
      {user.name?.[0] ?? "?"}
    </div>
  )
}

export function ParticipantList({
  participants,
  isOrganizer,
  onUpdate,
}: ParticipantListProps) {
  const [loading, setLoading] = useState<string | null>(null)

  const pending = participants.filter(
    (p: Participant) => p.status === "PENDING"
  )
  const accepted = participants.filter(
    (p: Participant) => p.status === "ACCEPTED"
  )
  const rejected = participants.filter(
    (p: Participant) => p.status === "REJECTED"
  )

  async function handleAction(
    participationId: string,
    action: "accept" | "reject"
  ) {
    setLoading(participationId)
    try {
      const res = await fetch(`/api/participations/${participationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) throw new Error()
      toast.success(action === "accept" ? "Zaakceptowano!" : "Odrzucono")
      onUpdate?.()
    } catch {
      toast.error("Wystąpił błąd")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Pending — only organizer sees this */}
      {isOrganizer && pending.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Clock size={14} className="text-yellow-500" />
            Oczekujące ({pending.length})
          </h3>
          <div className="space-y-2">
            {pending.map((p: Participant) => (
              <div
                key={p.id}
                className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-xl"
              >
                <Avatar user={p.user} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {p.user.name ?? "Użytkownik"}
                  </p>
                  <p className="text-xs text-gray-500">
                    Zgłoszenie:{" "}
                    {formatDate(p.requestedAt, {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleAction(p.id, "accept")}
                    disabled={loading === p.id}
                    className="flex items-center gap-1 px-3 py-1.5 bg-forest-600 hover:bg-forest-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Check size={13} /> Akceptuj
                  </button>
                  <button
                    onClick={() => handleAction(p.id, "reject")}
                    disabled={loading === p.id}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    <X size={13} /> Odrzuć
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accepted */}
      {accepted.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <UserCheck size={14} className="text-green-500" />
            Uczestnicy ({accepted.length})
          </h3>
          <div className="space-y-2">
            {accepted.map((p: Participant) => (
              <div
                key={p.id}
                className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl"
              >
                <Avatar user={p.user} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {p.user.name ?? "Użytkownik"}
                  </p>
                </div>
                <span className="badge bg-green-100 text-green-700">
                  <Check size={10} /> Zatwierdzony
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected — only organizer */}
      {isOrganizer && rejected.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <UserX size={14} className="text-red-400" />
            Odrzuceni ({rejected.length})
          </h3>
          <div className="space-y-2">
            {rejected.map((p: Participant) => (
              <div
                key={p.id}
                className="flex items-center gap-3 p-3 bg-[#f5f5f0] border border-gray-200 rounded-xl opacity-60"
              >
                <Avatar user={p.user} />
                <p className="text-sm text-gray-600 flex-1 truncate">
                  {p.user.name ?? "Użytkownik"}
                </p>
                <span className="badge bg-red-50 text-red-400">Odrzucony</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {accepted.length === 0 && pending.length === 0 && (
        <p className="text-sm text-slate-400 text-center py-6">Brak zgłoszeń</p>
      )}
    </div>
  )
}
