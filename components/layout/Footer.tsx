import React from "react"
import Link from "next/link"
import { Mountain } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-16">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-forest-600 rounded-xl flex items-center justify-center">
                <Mountain size={18} className="text-white" />
              </div>
              <span className="font-black text-lg tracking-tight">Tatry Razem</span>
            </div>
            <p className="text-gray-400 text-sm font-medium leading-relaxed">
              Platforma dla miłośników Tatr. Bezpieczniej w górach razem.
            </p>
          </div>

          {[
            {
              title: "Wycieczki",
              links: [
                { label: "Znajdź trasę", href: "/trips/search" },
                { label: "Dodaj wyjście", href: "/trips/new" },
                { label: "Dashboard", href: "/dashboard" },
              ],
            },
            {
              title: "Informacje",
              links: [
                { label: "Pogoda TOPR", href: "/pogoda" },
                { label: "Mój profil", href: "/profile" },
              ],
            },
            {
              title: "Zasoby",
              links: [
                { label: "TOPR", href: "https://topr.pl" },
                { label: "IMGW", href: "https://imgw.pl" },
                { label: "Lawiny.pl", href: "https://lawiny.topr.pl" },
              ],
            },
          ].map(({ title, links }) => (
            <div key={title}>
              <h4 className="font-black text-xs tracking-widest uppercase text-gray-500 mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href} className="text-gray-400 hover:text-white text-sm font-semibold transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-gray-500 text-sm font-medium">© 2025 Tatry Razem. Wszystkie prawa zastrzeżone.</p>
          <p className="text-gray-600 text-xs font-medium">Zbudowane z ❤️ dla miłośników Tatr</p>
        </div>
      </div>
    </footer>
  )
}
