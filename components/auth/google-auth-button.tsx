"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"

export function GoogleAuthButton({
  role,
  redirectTo,
  onError,
}: {
  role?: "customer" | "vendor"
  redirectTo?: string
  onError: (message: string) => void
}) {
  const [pending, setPending] = useState(false)

  async function handleClick() {
    if (pending) return
    setPending(true)
    onError("")
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo ?? "/dashboard",
        newUserCallbackURL: redirectTo ?? "/dashboard",
        errorCallbackURL: "/sign-in",
        additionalData: role ? { role } : undefined,
      })
      if (error) {
        onError(error.message || "Could not start Google sign-in.")
        setPending(false)
      }
    } catch {
      onError("Could not start Google sign-in. Please try again.")
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending}
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-background text-[13.5px] font-semibold transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
    >
      {pending ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <GoogleIcon />
      )}
      {pending ? "Connecting…" : "Continue with Google"}
    </button>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.62v2.77h3.86c2.26-2.09 3.58-5.16 3.58-8.63Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-2.77c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.52A7.2 7.2 0 0 1 4.89 12c0-.88.15-1.73.38-2.52V6.39H1.28a12 12 0 0 0 0 11.22l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.39l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  )
}
