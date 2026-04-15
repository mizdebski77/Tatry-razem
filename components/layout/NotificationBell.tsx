"use client"

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Bell, Check, UserCheck, UserX, MessageCircle, X } from "lucide-react"
import { formatTime } from "@/lib/utils"

interface Notification {
  id: string
  type: "join_request" | "accepted" | "rejected" | "message"
  title: string
  body: string
  href: string
  user: { id: string; name: string | null; image: string | null } | null
  createdAt: string
  read: boolean
}

const TYPE_ICON = {
  join_request: { icon: UserCheck, bg: "bg-blue-100", color: "text-blue-600" },
  accepted: { icon: Check, bg: "bg-emerald-100", color: "text-emerald-600" },
  rejected: { icon: UserX, bg: "bg-red-100", color: "text-red-600" },
  message: { icon: MessageCircle, bg: "bg-purple-100", color: "text-purple-600" },
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const unread = notifications.filter((n) => !n.read).length

  async function fetchNotifications() {
    setLoading(true)
    try {
      const res = await fetch("/api/notifications")
      if (!res.ok) return
      const data = await res.json()
      setNotifications(data.notifications ?? [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (open) fetchNotifications()
  }, [open])

  // Close on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handle)
    return () => document.removeEventListener("mousedown", handle)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-xl hover:bg-black/5 transition-colors"
        aria-label="Powiadomienia"
      >
        <Bell size={20} className="text-gray-600" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-black leading-none animate-pulse">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="font-black text-gray-900 text-sm tracking-tight">Powiadomienia</span>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                  {unread} nowych
                </span>
              )}
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-5 h-5 border-2 border-forest-600/30 border-t-forest-600 rounded-full animate-spin" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-10">
                <Bell size={28} className="text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm font-semibold">Brak powiadomień</p>
              </div>
            ) : (
              <div>
                {notifications.map((n) => {
                  const cfg = TYPE_ICON[n.type]
                  const Icon = cfg.icon
                  return (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                    >
                      {/* Icon or avatar */}
                      <div className="relative shrink-0">
                        {n.user?.image ? (
                          <Image src={n.user.image} alt={n.user.name ?? ""} width={36} height={36} className="rounded-full" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-sm">
                            {n.user?.name?.[0]?.toUpperCase() ?? "?"}
                          </div>
                        )}
                        <div className={`absolute -bottom-0.5 -right-0.5 w-4.5 w-5 h-5 rounded-full ${cfg.bg} flex items-center justify-center border border-white`}>
                          <Icon size={10} className={cfg.color} />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-gray-900 tracking-tight">{n.title}</p>
                        <p className="text-xs text-gray-500 font-medium mt-0.5 line-clamp-2 leading-snug">{n.body}</p>
                        <p className="text-xs text-gray-300 font-semibold mt-1">{formatTime(n.createdAt)}</p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-2.5">
              <Link href="/dashboard" onClick={() => setOpen(false)} className="text-xs font-bold text-forest-600 hover:text-forest-700">
                Zobacz wszystkie w dashboardzie →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
