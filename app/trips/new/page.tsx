import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { TripForm } from "@/components/trips/TripForm"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Dodaj trasę" }

export default async function NewTripPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login?callbackUrl=/trips/new")

  return (
    <div className="page-container py-10 max-w-2xl bg-[#f5f5f0] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-1 tracking-tight">Dodaj trasę</h1>
        <p className="text-gray-500 font-medium">Zaplanuj wyjście i znajdź towarzyszy</p>
      </div>
      <TripForm />
    </div>
  )
}
