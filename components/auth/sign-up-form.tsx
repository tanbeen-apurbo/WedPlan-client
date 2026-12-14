"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { BriefcaseBusiness, Eye, EyeOff, Loader2, LockKeyhole, Mail, UserRound } from "lucide-react"
import { toast } from "sonner"

import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { ImageUpload } from "@/components/auth/image-upload"
import { RolePicker } from "@/components/auth/role-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient, useSession, type SessionUser } from "@/lib/auth-client"
import { roleHomePath } from "@/lib/auth-roles"

type SignUpPayload = {
  name: string
  email: string
  password: string
  role: "customer" | "vendor"
  image?: string
  businessName?: string
}

export function SignUpForm({
  redirectTo,
  initialError = "",
}: {
  redirectTo?: string
  initialError?: string
}) {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = useSession()
  const user = session?.user as SessionUser | undefined

  const [role, setRole] = useState<"customer" | "vendor">("customer")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [image, setImage] = useState("")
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

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (trimmedName.length < 2) {
      setError("Enter the name you want to show on your profile.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.")
      return
    }
    if (password.length < 6) {
      setError("Your password needs at least 6 characters.")
      return
    }
    if (!/[A-Z]/.test(password)) {
      setError("Add at least one uppercase letter to your password.")
      return
    }
    if (!/[a-z]/.test(password)) {
      setError("Add at least one lowercase letter to your password.")
      return
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.")
      return
    }

    setPending(true)
    const payload: SignUpPayload = {
      name: trimmedName,
      email: trimmedEmail,
      password,
      role,
      ...(image ? { image } : {}),
      ...(role === "vendor" && businessName.trim()
        ? { businessName: businessName.trim() }
        : {}),
    }

    const { data, error: signUpError } = await authClient.signUp.email(
      payload as unknown as Parameters<typeof authClient.signUp.email>[0]
    )

    if (signUpError) {
      setError(signUpError.message || "We could not create your account.")
      setPending(false)
      return
    }

    toast.success("Account created. Welcome to WedPlan.")
    const createdRole = (data?.user as SessionUser | undefined)?.role
    router.replace(redirectTo ?? roleHomePath(createdRole ?? role))
    router.refresh()
  }

  return (
    <div className="space-y-5">
      <RolePicker value={role} onChange={setRole} disabled={pending} />

      <GoogleAuthButton role={role} redirectTo={redirectTo} onError={setError} />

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
        <ImageUpload
          value={image}
          onChange={setImage}
          label="Profile photo"
          hint="Optional — helps vendors recognise you."
        />

        <div>
          <Label htmlFor="sign-up-name" className="text-[12px]">
            Full name
          </Label>
          <div className="relative mt-1.5">
            <UserRound
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="sign-up-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ayesha Rahman"
              autoComplete="name"
              required
              disabled={pending}
              className="h-11 pl-9"
            />
          </div>
        </div>

        {role === "vendor" ? (
          <div>
            <Label htmlFor="sign-up-business" className="text-[12px]">
              Business name <span className="text-muted-foreground">(optional)</span>
            </Label>
            <div className="relative mt-1.5">
              <BriefcaseBusiness
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="sign-up-business"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Lumière Wedding Studio"
                disabled={pending}
                className="h-11 pl-9"
              />
            </div>
          </div>
        ) : null}

        <div>
          <Label htmlFor="sign-up-email" className="text-[12px]">
            Email
          </Label>
          <div className="relative mt-1.5">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="sign-up-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              disabled={pending}
              className="h-11 pl-9"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="sign-up-password" className="text-[12px]">
            Password
          </Label>
          <div className="relative mt-1.5">
            <LockKeyhole
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="sign-up-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              minLength={6}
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
          <p className="mt-1.5 text-[10.5px] text-muted-foreground">
            6+ characters with one uppercase and one lowercase letter.
          </p>
        </div>

        <div>
          <Label htmlFor="sign-up-confirm" className="text-[12px]">
            Confirm password
          </Label>
          <Input
            id="sign-up-confirm"
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            required
            disabled={pending}
            className="mt-1.5 h-11"
          />
        </div>

        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="h-11 w-full rounded-xl text-[13.5px] font-semibold"
        >
          {pending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
          {pending ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="text-center text-[10.5px] leading-relaxed text-muted-foreground">
        By creating an account you agree to WedPlan&apos;s terms and privacy
        policy. Admin accounts are created by the WedPlan team only.
      </p>
    </div>
  )
}
