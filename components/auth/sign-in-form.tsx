"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react"
import { toast } from "sonner"

import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient, useSession, type SessionUser } from "@/lib/auth-client"
import { roleHomePath } from "@/lib/auth-roles"

export function SignInForm({
  redirectTo,
  initialError = "",
}: {
  redirectTo?: string
  initialError?: string
}) {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = useSession()
  const user = session?.user as SessionUser | undefined

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(initialError)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!sessionPending && user) {
      router.replace(redirectTo ?? roleHomePath(user.role))
    }
  }, [redirectTo, router, sessionPending, user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError("")

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError("Enter your email and password to continue.")
      return
    }

    setPending(true)
    const { data, error: signInError } = await authClient.signIn.email({
      email: trimmedEmail,
      password,
      rememberMe: true,
    })

    if (signInError) {
      setError(signInError.message || "Those details did not match an account.")
      setPending(false)
      return
    }

    toast.success("Signed in.")
    const role = (data?.user as SessionUser | undefined)?.role
    router.replace(redirectTo ?? roleHomePath(role))
    router.refresh()
  }

  return (
    <div className="space-y-5">
      <GoogleAuthButton redirectTo={redirectTo} onError={setError} />

      <div className="flex items-center gap-3 text-[10.5px] text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2 text-[12px] text-destructive"
        >
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="sign-in-email" className="text-[12px]">
            Email
          </Label>
          <div className="relative mt-1.5">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="sign-in-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              disabled={pending}
              className="h-11 pl-9"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="sign-in-password" className="text-[12px]">
            Password
          </Label>
          <div className="relative mt-1.5">
            <LockKeyhole
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="sign-in-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              required
              disabled={pending}
              className="h-11 pr-10 pl-9"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="h-11 w-full rounded-xl text-[13.5px] font-semibold"
        >
          {pending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  )
}
