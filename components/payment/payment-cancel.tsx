"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft, CreditCard, XCircle } from "lucide-react"

import { PageLoader } from "@/components/site/section"
import { useSession, type SessionUser } from "@/lib/auth-client"

export function PaymentCancel() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user as SessionUser | undefined

  useEffect(() => {
    if (isPending) return
    if (!user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`)
    }
  }, [isPending, pathname, router, user])

  if (isPending || !user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <PageLoader label="Checking your account" />
      </main>
    )
  }

  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 text-center shadow-[0_30px_70px_-50px_rgba(58,23,39,0.6)] sm:p-9">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground ring-8 ring-muted/40">
          <XCircle aria-hidden="true" className="size-8" />
        </span>
        <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Checkout cancelled
        </p>
        <h1 className="mt-2 text-balance font-display text-[30px] leading-[1.1] font-medium">
          No payment was taken
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
          Your Free plan is unchanged and everything else works as before. You can return
          to the vendor dashboard or restart the upgrade whenever you are ready.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/dashboard/vendor/subscription"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <CreditCard aria-hidden="true" className="size-4" />
            Try upgrade again
          </Link>
          <Link
            href="/dashboard/vendor"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-border px-5 text-[13px] font-semibold transition-colors hover:bg-muted"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to dashboard
          </Link>
        </div>

        <p className="mt-6 text-[10.5px] text-muted-foreground">
          {user?.email ? `Signed in as ${user.email}` : "Signed in"}
        </p>
      </div>
    </main>
  )
}
