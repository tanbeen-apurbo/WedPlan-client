"use client"

import { useState } from "react"
import { Check, Crown, Loader2, ShieldCheck, Sparkles, X } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading } from "@/components/dashboard/ui"
import { StatusBadge } from "@/components/dashboard/ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { api, ApiError } from "@/lib/api"
import { formatDate, formatMoney } from "@/lib/config"
import type { Transaction } from "@/lib/types"
import { cn } from "@/lib/utils"

type StatusResponse = {
  premium: boolean
  subscriptionPlan: string
  businessName?: string
}

const freeFeatures = [
  "Up to 3 active services",
  "Booking request inbox",
  "Accept and decline requests",
  "Standard directory placement",
]

const premiumFeatures = [
  "Unlimited active services",
  "Premium badge on every listing",
  "Priority placement in the directory",
  "Everything in Free, for life",
]

export function VendorSubscription() {
  const { data, loading, refetch } = useApi<StatusResponse>("/api/stripe/status")
  const { data: txData, loading: txLoading } = useApi<{
    transactions: Transaction[]
  }>("/api/vendor/transactions")
  const [pending, setPending] = useState(false)

  const premium = data?.premium === true
  const transactions = txData?.transactions ?? []

  async function upgrade() {
    if (pending) return
    setPending(true)
    try {
      const result = await api<{ url: string }>("/api/stripe/create-checkout-session", {
        method: "POST",
      })
      if (result.url) {
        window.location.href = result.url
        return
      }
      toast.error("Stripe did not return a checkout link.")
    } catch (error) {
      if (error instanceof ApiError && error.data?.alreadyPremium) {
        toast.success("You are already a Premium vendor.")
        await refetch()
        return
      }
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="Subscription"
        description="One plan, one payment. Premium is a lifetime upgrade — no renewals, no surprise charges."
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-[360px] rounded-2xl" />
          <Skeleton className="h-[360px] rounded-2xl" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <section
            className={cn(
              "rounded-2xl border p-5 sm:p-6",
              premium
                ? "border-border/70 bg-card"
                : "border-primary/40 bg-primary/[0.04] shadow-[0_20px_45px_-35px_rgba(110,29,51,0.6)]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-medium">Free</h2>
              {!premium ? <Badge variant="outline">Current plan</Badge> : null}
            </div>
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">
              For vendors testing the platform.
            </p>
            <p className="mt-4 font-display text-[34px] leading-none">$0</p>
            <p className="text-[11px] text-muted-foreground">Always free</p>

            <ul className="mt-5 space-y-2.5">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-[12.5px]">
                  <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  {feature}
                </li>
              ))}
              <li className="flex items-start gap-2 text-[12.5px] text-muted-foreground">
                <X aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                No Premium badge
              </li>
            </ul>

            <div className="mt-6 rounded-lg border border-border bg-background px-3 py-2.5 text-[11px] text-muted-foreground">
              {premium
                ? "You have already upgraded — the Free limits no longer apply."
                : "You are on the Free plan."}
            </div>
          </section>

          <section className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/12 via-card to-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-2xl font-medium">
                Premium
                <Crown aria-hidden="true" className="size-4 text-gold" />
              </h2>
              {premium ? (
                <Badge variant="gold">
                  <Sparkles aria-hidden="true" className="size-3" />
                  Active
                </Badge>
              ) : (
                <Badge variant="gold">Lifetime</Badge>
              )}
            </div>
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">
              For vendors with a full calendar.
            </p>
            <p className="mt-4 font-display text-[34px] leading-none">
              One payment
            </p>
            <p className="text-[11px] text-muted-foreground">
              Yours for life — no monthly fee
            </p>

            <ul className="mt-5 space-y-2.5">
              {premiumFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-[12.5px]">
                  <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>

            {premium ? (
              <div className="mt-6 rounded-lg border border-emerald-600/25 bg-emerald-500/10 px-3 py-2.5 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300">
                Premium is active on this account. You will not be charged again.
              </div>
            ) : (
              <Button
                onClick={() => void upgrade()}
                disabled={pending}
                aria-busy={pending}
                className="mt-6 h-11 w-full rounded-xl text-[13px] font-semibold"
              >
                {pending ? (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <Crown aria-hidden="true" className="size-4" />
                )}
                {pending ? "Opening checkout…" : "Upgrade to Premium"}
              </Button>
            )}
          </section>
        </div>
      )}

      <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-card px-4 py-3 text-[11.5px] leading-relaxed text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        Payments are handled by Stripe Checkout. Premium is activated only after
        our server verifies the paid session directly with Stripe — the success
        page alone cannot unlock it.
      </p>

      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="border-b border-border/60 px-5 py-4">
          <h3 className="font-display text-[19px] font-medium">Payment history</h3>
          <p className="text-[11.5px] text-muted-foreground">
            Verified Premium payments on this account.
          </p>
        </div>
        <div className="p-4">
          {txLoading ? (
            <Skeleton className="h-16 rounded-xl" />
          ) : transactions.length === 0 ? (
            <p className="py-6 text-center text-[12.5px] text-muted-foreground">
              No payments yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {transactions.map((transaction) => (
                <li
                  key={transaction._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background px-3 py-2.5"
                >
                  <div>
                    <p className="text-[12.5px] font-semibold capitalize">
                      {transaction.plan} plan
                    </p>
                    <p className="text-[10.5px] text-muted-foreground">
                      {formatDate(transaction.createdAt)} ·{" "}
                      {transaction.stripeSessionId.slice(-12)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12.5px] font-semibold">
                      {formatMoney(transaction.amount)}
                    </span>
                    <StatusBadge status={transaction.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
