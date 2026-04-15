"use client"
import React, { useEffect } from "react"
import { signIn, useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { Mountain, Github } from "lucide-react"

export default function LoginPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useSearchParams()
  const callbackUrl = params.get("callbackUrl") ?? "/dashboard"

  useEffect(() => {
    if (session) router.push("/dashboard")
  }, [session, router])

  return (
    <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-forest-600 rounded-2xl mb-4 shadow-sm">
            <Mountain size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Tatry Razem</h1>
          <p className="text-gray-500 mt-1 text-sm font-medium">Zaloguj się, aby kontynuować</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-3">
          <button
            onClick={() => signIn("google", { callbackUrl })}
            className="w-full flex items-center justify-center gap-3 px-5 py-3 border border-slate-200 rounded-xl hover:bg-[#f5f5f0] transition-colors font-medium text-slate-700"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Kontynuuj z Google
          </button>

          {process.env.NEXT_PUBLIC_GITHUB_ENABLED === "true" && (
            <button
              onClick={() => signIn("github", { callbackUrl })}
              className="w-full flex items-center justify-center gap-3 px-5 py-3 bg-gray-900 rounded-xl hover:bg-slate-800 transition-colors font-medium text-white"
            >
              <Github size={18} />
              Kontynuuj z GitHub
            </button>
          )}

          <p className="text-xs text-slate-400 text-center pt-2 leading-relaxed">
            Logując się, akceptujesz zasady korzystania z serwisu.<br />
            Twoje dane są bezpieczne.
          </p>
        </div>
      </div>
    </div>
  )
}
