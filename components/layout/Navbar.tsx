"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import { Mountain, Menu, X, LogOut, User, LayoutDashboard, Plus, Search, Cloud } from "lucide-react"
import Image from "next/image"
import { NotificationBell } from "@/components/layout/NotificationBell"

export function Navbar() {
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === "/"

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30)
    window.addEventListener("scroll", handler)
    return () => window.removeEventListener("scroll", handler)
  }, [])

  const navBg = scrolled || !isHome
    ? "bg-white/95 backdrop-blur-md  shadow-sm"
    : "bg-transparent"

  const linkColor = scrolled || !isHome ? "text-gray-600 hover:text-gray-900" : "text-white/80 hover:text-white"
  const logoColor = scrolled || !isHome ? "text-gray-900" : "text-white"

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-forest-600 flex items-center justify-center group-hover:bg-forest-700 transition-colors shadow-sm">
              <Mountain size={16} className="text-white" />
            </div>
            <span className={`font-black text-base tracking-tight transition-colors ${logoColor}`}>
              Tatry Razem
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {[
              { href: "/trips/search", label: "Znajdź trasę", icon: Search },
              { href: "/pogoda", label: "Pogoda", icon: Cloud },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  pathname === href
                    ? "bg-forest-50 text-forest-700"
                    : `${linkColor}`
                }`}
              >
                <Icon size={14} />
                {label}
              </Link>
            ))}
            {session && (
              <Link
                href="/trips/new"
                className="flex items-center gap-1.5 ml-1 px-4 py-2 rounded-xl text-sm font-bold bg-forest-600 text-white hover:bg-forest-700 transition-colors shadow-sm"
              >
                <Plus size={14} />
                Dodaj trasę
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    pathname === "/dashboard" ? "bg-forest-50 text-forest-700" : `${linkColor}`
                  }`}
                >
                  <LayoutDashboard size={14} />
                  Dashboard
                </Link>

                {session && <NotificationBell />}

                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="flex items-center gap-2 p-1 rounded-xl hover:bg-black/5 transition-colors"
                  >
                    {session.user?.image ? (
                      <Image src={session.user.image} alt={session.user.name ?? ""} width={32} height={32} className="rounded-full border-2 border-white shadow-sm" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-forest-600 flex items-center justify-center text-white text-sm font-bold">
                        {(session.user?.name ?? "U")[0].toUpperCase()}
                      </div>
                    )}
                  </button>

                  {userMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 top-12 z-50 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                          <p className="font-bold text-gray-900 text-sm truncate">{session.user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{session.user?.email}</p>
                        </div>
                        <Link href="/profile" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors">
                          <User size={14} /> Profil
                        </Link>
                        <Link href="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors">
                          <LayoutDashboard size={14} /> Dashboard
                        </Link>
                        <div className="border-t border-gray-100 mt-1" />
                        <button
                          onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: "/" }) }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors"
                        >
                          <LogOut size={14} /> Wyloguj się
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <Link href="/login" className="bg-forest-600 hover:bg-forest-700 text-white font-bold px-5 py-2 rounded-xl text-sm transition-colors shadow-sm">
                Zaloguj się
              </Link>
            )}

            <button onClick={() => setMobileOpen((v) => !v)} className={`md:hidden p-2 rounded-xl transition-colors ${scrolled || !isHome ? "hover:bg-gray-100 text-gray-600" : "hover:bg-white/10 text-white"}`}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 flex flex-col gap-1 bg-white">
            {[
              { href: "/trips/search", label: "Znajdź trasę", icon: Search },
              { href: "/pogoda", label: "Pogoda & Warunki", icon: Cloud },
            ].map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-gray-700 hover:bg-gray-50 text-sm font-semibold">
                <Icon size={15} /> {label}
              </Link>
            ))}
            {session && (
              <>
                <Link href="/trips/new" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-forest-700 bg-forest-50 text-sm font-bold">
                  <Plus size={15} /> Dodaj trasę
                </Link>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-gray-700 hover:bg-gray-50 text-sm font-semibold">
                  <LayoutDashboard size={15} /> Dashboard
                </Link>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-gray-700 hover:bg-gray-50 text-sm font-semibold">
                  <User size={15} /> Profil
                </Link>
                <button onClick={() => { signOut({ callbackUrl: "/" }); setMobileOpen(false) }} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-red-600 hover:bg-red-50 text-sm font-semibold w-full text-left">
                  <LogOut size={15} /> Wyloguj się
                </button>
              </>
            )}
            {!session && (
              <Link href="/login" onClick={() => setMobileOpen(false)} className="mx-4 mt-2 bg-forest-600 text-white font-bold px-5 py-3 rounded-xl text-sm text-center hover:bg-forest-700 transition-colors">
                Zaloguj się
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
