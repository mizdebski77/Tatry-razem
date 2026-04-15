import Link from "next/link"
import { Mountain } from "lucide-react"

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-[#f5f5f0]">
      <Mountain size={64} className="text-slate-300 mb-6" />
      <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">404</h1>
      <p className="text-xl text-gray-600 mb-2 font-semibold">Ta strona nie istnieje</p>
      <p className="text-slate-400 mb-8">Może zgubiłeś się na szlaku?</p>
      <Link href="/" className="btn-primary">
        Wróć na stronę główną
      </Link>
    </div>
  )
}
