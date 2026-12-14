"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { Brand } from "@/components/site/brand"
import { Button } from "@/components/ui/button"
import { api, ApiError } from "@/lib/api"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { roleHomePath } from "@/lib/auth-roles"

type VerifyState =
  | { kind: "idle" }
  | { kind: "verifying" }
  | { kind: "pending"; message: string }
  | { kind: "success"; message: string; alreadyVerified: boolean }
  | { kind: "error"; message: string; retryable: boolean }

export function PaymentSuccess({ sessionId }: { sessionId: string }) {
  const router = useRouter()
  const reduce = useReducedMotion()
  const { data: session, isPending, refetch } = useSession()
  const user = session?.user as SessionUser | undefined

  const [state, setState] = useState<VerifyState>({ kind: "verifying" })
  const started = useRef(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const verify = useCallback(async () => {
    if (!sessionId) return

    try {
      const result = await api<{
        success: boolean
        alreadyVerified?: boolean
        message?: string
      }>("/api/stripe/verify-payment", {
        method: "POST",
        body: { sessionId },
      })

      // Refresh the Better Auth session so the navbar and dashboard show
      // Premium immediately — the user never has to sign out.
      await refetch()
      if (!mounted.current) return
      setState({
        kind: "success",
        message: result.message || "Premium activated.",
        alreadyVerified: Boolean(result.alreadyVerified),
      })
    } catch (error) {
      if (!mounted.current) return
      if (error instanceof ApiError) {
        if (error.status === 400) {
          // Stripe may still be settling the payment. Let the visitor retry
          // safely — verification is idempotent on the server.
          setState({
            kind: "pending",
            message:
              error.message ||
              "Your payment is still being confirmed by Stripe. This usually takes a few seconds.",
          })
          return
        }
        if (error.status === 401) {
          router.replace(
            `/sign-in?redirect=${encodeURIComponent(
              `/payment/success?session_id=${sessionId}`
            )}`
          )
          return
        }
        setState({
          kind: "error",
          message: error.message,
          retryable: error.status >= 500,
        })
        return
      }
      setState({
        kind: "error",
        message: "Could not verify this payment right now. Please retry.",
        retryable: true,
      })
    }
  }, [refetch, router, sessionId])

  // Wait for the Better Auth session before calling the protected endpoint.
  useEffect(() => {
    if (isPending || started.current) return
    if (!user) {
      router.replace(
        `/sign-in?redirect=${encodeURIComponent(
          `/payment/success${sessionId ? `?session_id=${sessionId}` : ""}`
        )}`
      )
      return
    }
    if (user.role !== "vendor" || !sessionId) return
    started.current = true
    // The verification callback only updates state after awaiting Stripe, and
    // it is guarded by a ref so it runs once per session id.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void verify()
  }, [isPending, router, sessionId, user, verify])

  // Non-vendor and missing-session states are derived during render instead of
  // being pushed into state from an effect.
  const view: VerifyState =
    !isPending && user && user.role !== "vendor"
      ? {
          kind: "error",
          message:
            "Only vendor accounts can purchase WedPlan Premium. You have not been charged for this session on this account.",
          retryable: false,
        }
      : !sessionId
        ? {
            kind: "error",
            message:
              "This link is missing the Stripe checkout reference. If you completed a payment, contact support with your receipt.",
            retryable: false,
          }
        : state

  const retry = () => {
    if (view.kind === "verifying") return
    setState({ kind: "verifying" })
    void verify()
  }

  return (
    <main className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 50% 40% at 50% 0%, color-mix(in oklab, var(--color-gold) 16%, transparent), transparent 70%)",
            "radial-gradient(ellipse 45% 40% at 10% 90%, color-mix(in oklab, var(--color-wine) 10%, transparent), transparent 70%)",
          ].join(", "),
        }}
      />

      <div className="container-page flex min-h-[78vh] flex-col items-center justify-center py-14">
        <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 text-center shadow-[0_30px_70px_-50px_rgba(58,23,39,0.6)] sm:p-9">
          <div className="mb-6 flex justify-center">
            <Brand compact />
          </div>

          {view.kind === "success" ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 ring-8 ring-emerald-500/8 dark:text-emerald-300">
                <CheckCircle2 aria-hidden="true" className="size-8" />
              </span>
              <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
                Payment verified
              </p>
              <h1 className="mt-2 text-balance font-display text-[32px] leading-[1.1] font-medium">
                Welcome to WedPlan Premium
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
                {view.message} Your account now has unlimited active services and a
                Premium badge. You will not be charged again for this upgrade.
              </p>

              <div className="mt-6 grid gap-2 text-left">
                {[
                  "Unlimited active wedding services",
                  "Premium badge on your vendor profile and listings",
                  "Priority placement in the public directory",
                ].map((item) => (
                  <p
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-border/70 bg-background px-3 py-2.5 text-[12.5px]"
                  >
                    <Sparkles aria-hidden="true" className="size-3.5 shrink-0 text-gold" />
                    {item}
                  </p>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/dashboard/vendor/services/new"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Publish a new service
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/dashboard/vendor"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border px-5 text-[13px] font-semibold transition-colors hover:bg-muted"
                >
                  Go to dashboard
                </Link>
              </div>
            </motion.div>
          ) : view.kind === "pending" ? (
            <div>
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-500/12 text-amber-600 ring-8 ring-amber-500/8 dark:text-amber-300">
                <Clock aria-hidden="true" className="size-8" />
              </span>
              <h1 className="mt-5 text-balance font-display text-[30px] leading-[1.1] font-medium">
                Confirming your payment
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
                {view.message}
              </p>
              <Button
                onClick={retry}
                className="mt-6 h-11 w-full rounded-full text-[13px] font-semibold"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Check again
              </Button>
              <p className="mt-3 text-[11px] text-muted-foreground">
                It is safe to check again — repeated checks never create duplicate
                payments.
              </p>
            </div>
          ) : view.kind === "error" ? (
            <div>
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5">
                <AlertTriangle aria-hidden="true" className="size-8" />
              </span>
              <h1 className="mt-5 text-balance font-display text-[30px] leading-[1.1] font-medium">
                We could not verify this payment
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
                {view.message}
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                {view.retryable ? (
                  <Button
                    onClick={retry}
                    className="h-11 flex-1 rounded-full text-[13px] font-semibold"
                  >
                    <RefreshCw aria-hidden="true" className="size-4" />
                    Try again
                  </Button>
                ) : null}
                <Link
                  href="/dashboard/vendor/subscription"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border px-5 text-[13px] font-semibold transition-colors hover:bg-muted"
                >
                  Back to subscription
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Loader2 aria-hidden="true" className="size-8 animate-spin" />
              </span>
              <h1 className="mt-5 text-balance font-display text-[30px] leading-[1.1] font-medium">
                Verifying your payment
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
                We are checking this checkout session directly with Stripe. Please keep
                this page open — it only takes a moment.
              </p>
              <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-background px-4 py-3 text-[11.5px] text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
                Secured by Stripe · verified on the WedPlan server
              </div>
            </div>
          )}

          <p className="mt-7 text-[10.5px] text-muted-foreground">
            {user?.email ? `Signed in as ${user.email}` : "Checking your session…"}
          </p>
        </div>

        <Link
          href={user ? roleHomePath(user.role) : "/"}
          className="mt-6 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {user ? "Return to your dashboard" : "Return home"}
        </Link>
      </div>
    </main>
  )
}
