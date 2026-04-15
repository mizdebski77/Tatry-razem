import React from "react"
import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/layout/Providers"
import { Navbar } from "@/components/layout/Navbar"
import { Toaster } from "react-hot-toast"
import { Footer } from "@/components/layout/Footer"

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
})

export const metadata: Metadata = {
  title: { default: "Tatry Razem", template: "%s | Tatry Razem" },
  description: "Znajdź towarzyszy na tatrzańskie wycieczki. Bezpieczniej, razem.",
  keywords: ["Tatry", "wycieczki górskie", "TOPR", "treking", "hiking", "Zakopane"],
  openGraph: {
    title: "Tatry Razem",
    description: "Znajdź towarzyszy na tatrzańskie wycieczki",
    locale: "pl_PL",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" suppressHydrationWarning>
      <body className={`${plusJakarta.className} bg-[#f5f5f0] text-gray-900 antialiased`}>
        <Providers>
          <Navbar />
          <main className="min-h-screen pt-0">{children}</main>
          <Footer />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: { borderRadius: "12px", background: "#1e293b", color: "#f8fafc", fontFamily: "Plus Jakarta Sans" },
              success: { iconTheme: { primary: "#2d6a2d", secondary: "#fff" } },
              error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}
