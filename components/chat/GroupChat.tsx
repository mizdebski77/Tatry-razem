"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { Send, ArrowLeft, Users } from "lucide-react"
import { formatTime } from "@/lib/utils"

interface Message {
  id: string
  content: string
  sentAt: string | Date
  userId: string
  user: { id: string; name: string | null; image: string | null }
}

interface Member {
  id: string
  name: string | null
  image: string | null
}

interface GroupChatProps {
  tripId: string
  tripName: string
  userId: string
  currentUserName: string
  currentUserImage: string | null
  members: Member[]
  initialMessages: Message[]
}

function Avatar({
  user,
  size = 32,
}: {
  user: { name: string | null; image: string | null }
  size?: number
}) {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt={user.name ?? ""}
        width={size}
        height={size}
        className="rounded-full shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }
  const initials = (user.name ?? "?")
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  return (
    <div
      className="rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-xs font-semibold shrink-0"
      style={{ width: size, height: size }}
    >
      {initials}
    </div>
  )
}

export function GroupChat({
  tripId,
  tripName,
  userId,
  currentUserName,
  currentUserImage,
  members,
  initialMessages,
}: GroupChatProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const latestIdRef = useRef<string>(
    initialMessages[initialMessages.length - 1]?.id ?? ""
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const pollMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages?tripId=${tripId}`)
      if (!res.ok) return
      const all: Message[] = await res.json()
      if (all.length > 0 && all[all.length - 1].id !== latestIdRef.current) {
        setMessages(all)
        latestIdRef.current = all[all.length - 1].id
      }
    } catch {
      // silent poll failure
    }
  }, [tripId])

  useEffect(() => {
    const interval = setInterval(pollMessages, 4000)
    return () => clearInterval(interval)
  }, [pollMessages])

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    const content = input.trim()
    if (!content || sending) return

    setSending(true)
    const optimistic: Message = {
      id: `opt-${Date.now()}`,
      content,
      sentAt: new Date().toISOString(),
      userId,
      user: { id: userId, name: currentUserName, image: currentUserImage },
    }
    setMessages((prev: Message[]) => [...prev, optimistic])
    setInput("")

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, content }),
      })
      if (!res.ok) throw new Error("Send failed")
      const real: Message = await res.json()
      setMessages((prev: Message[]) =>
        prev.map((m: Message) => (m.id === optimistic.id ? real : m))
      )
      latestIdRef.current = real.id
    } catch {
      setMessages((prev: Message[]) =>
        prev.filter((m: Message) => m.id !== optimistic.id)
      )
      setInput(content)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  function isContinuation(msg: Message, prev: Message | undefined): boolean {
    if (!prev) return false
    return (
      prev.userId === msg.userId &&
      new Date(msg.sentAt).getTime() - new Date(prev.sentAt).getTime() < 120_000
    )
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-[#f5f5f0]">
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 shadow-sm">
          <Link
            href={`/trips/${tripId}`}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-black text-gray-900 truncate tracking-tight">{tripName}</h1>
            <p className="text-xs text-gray-400 font-medium">{members.length} uczestników</p>
          </div>
          <button
            onClick={() => setShowMembers((v) => !v)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <Users size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto chat-messages bg-[#f5f5f0] px-4 py-6 space-y-1">
          {messages.length === 0 && (
            <div className="text-center text-slate-400 text-sm py-16">
              Napisz pierwszą wiadomość! 👋
            </div>
          )}
          {messages.map((msg: Message, i: number) => {
            const isMe = msg.userId === userId
            const prev = messages[i - 1]
            const continuation = isContinuation(msg, prev)

            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isMe ? "flex-row-reverse" : ""} ${
                  continuation ? "mt-0.5" : "mt-4"
                }`}
              >
                {!continuation ? (
                  <Avatar user={msg.user} size={32} />
                ) : (
                  <div className="w-8 shrink-0" />
                )}
                <div
                  className={`max-w-[70%] flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  {!continuation && (
                    <p
                      className={`text-xs text-slate-400 mb-1 ${
                        isMe ? "text-right" : ""
                      }`}
                    >
                      {isMe ? "Ty" : msg.user.name ?? "Uczestnik"}
                      <span className="ml-1.5">{formatTime(msg.sentAt)}</span>
                    </p>
                  )}
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                      isMe
                        ? "bg-forest-600 text-white rounded-tr-sm"
                        : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
                    } ${msg.id.startsWith("opt-") ? "opacity-60" : ""}`}
                  >
                    {msg.content}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={sendMessage}
          className="bg-white border-t border-gray-100 px-4 py-3 shadow-sm"
        >
          <div className="flex gap-2 items-center">
            <input
              ref={inputRef}
              className="input flex-1 text-sm py-2.5"
              placeholder="Napisz wiadomość..."
              value={input}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setInput(e.target.value)
              }
              maxLength={2000}
              autoFocus
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="bg-forest-600 hover:bg-forest-700 text-white px-4 py-2.5 rounded-xl font-bold shrink-0 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              {sending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Members sidebar */}
      {showMembers && (
        <aside className="w-60 bg-white border-l border-gray-100 flex flex-col shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-black text-gray-900 text-sm tracking-tight">
              Uczestnicy ({members.length})
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-1">
            {members.map((m: Member) => (
              <div key={m.id} className="flex items-center gap-2.5 px-4 py-2">
                <Avatar user={m} size={28} />
                <span className="text-sm text-slate-700 truncate">
                  {m.name ?? "Uczestnik"}
                </span>
                {m.id === userId && (
                  <span className="text-xs text-slate-400 ml-auto">Ty</span>
                )}
              </div>
            ))}
          </div>
        </aside>
      )}
    </div>
  )
}
