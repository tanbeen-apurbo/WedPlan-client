"use client"

import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Files,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react"

import { DashboardHeading, MiniEmpty, StatCard, StatusBadge } from "@/components/dashboard/ui"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { formatDate } from "@/lib/config"
import type { Booking, Service, VendorStats } from "@/lib/types"

export function VendorOverview() {
  const { data: session } = useSession()
  const user = session?.user as SessionUser | undefined

  const { data: statsData, loading: statsLoading } = useApi<{ stats: VendorStats }>(
    "/api/stats/vendor"
  )
  const { data: bookingsData, loading: bookingsLoading } = useApi<{
    bookings: Booking[]
  }>("/api/vendor/bookings")
  const { data: servicesData } = useApi<{ services: Service[] }>("/api/vendor/services")

  const stats = statsData?.stats
  const bookings = bookingsData?.bookings ?? []
  const services = servicesData?.services ?? []
  const pending = bookings.filter((booking) => booking.status === "pending").slice(0, 4)

  const planLabel = stats?.premium ? "Premium" : "Free"
  const nearLimit =
    !stats?.premium && services.length >= (stats?.freeLimit ?? 3)

  return (
    <div className="space-y-7">
      <DashboardHeading
        title={`Good to see you${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="A quick look at your listings, incoming requests and plan."
        action={
          <Link
            href="/dashboard/vendor/services/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[12.5px] font-semibold text-primary-foreground"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            Add service
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statsLoading || !stats ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[112px] rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard label="Total services" value={stats.totalServices} icon={Files} tone="wine" />
            <StatCard label="Active services" value={stats.activeServices} icon={CheckCircle2} />
            <StatCard label="Pending requests" value={stats.pendingBookings} icon={Clock} tone="gold" />
            <StatCard label="Accepted bookings" value={stats.acceptedBookings} icon={CalendarDays} />
          </>
        )}
      </div>

      {stats ? (
        <section className="relative overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-[11.5px] font-semibold text-muted-foreground">
                <Wallet aria-hidden="true" className="size-4 text-gold" />
                Current subscription
              </p>
              <div className="mt-1.5 flex items-center gap-2.5">
                <h3 className="font-display text-2xl font-medium">{planLabel} plan</h3>
                {stats.premium ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/20 px-2.5 py-1 text-[10px] font-bold text-amber-800 dark:text-amber-200">
                    <Sparkles aria-hidden="true" className="size-3" />
                    PREMIUM
                  </span>
                ) : null}
              </div>
              <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">
                {stats.premium
                  ? "Unlimited active services, a Premium badge on every listing, and priority placement in the directory."
                  : `You can publish up to ${stats.freeLimit} active services on the Free plan. Premium removes the limit.`}
              </p>
            </div>
            <Link
              href="/dashboard/vendor/subscription"
              className={
                stats.premium
                  ? "inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-[12.5px] font-semibold"
                  : "inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[12.5px] font-semibold text-primary-foreground"
              }
            >
              {stats.premium ? "Manage plan" : "Upgrade to Premium"}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
          {nearLimit ? (
            <p className="mt-4 rounded-lg border border-amber-600/25 bg-amber-500/10 px-3 py-2 text-[11.5px] text-amber-800 dark:text-amber-200">
              You have reached the Free plan listing limit. Upgrade to keep publishing.
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border/60 px-5 py-4">
          <div>
            <h3 className="font-display text-[19px] font-medium">New booking requests</h3>
            <p className="text-[11.5px] text-muted-foreground">
              Accept or decline from Booking requests.
            </p>
          </div>
          <Link
            href="/dashboard/vendor/bookings"
            className="text-[12px] font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="p-3 sm:p-4">
          {bookingsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : pending.length === 0 ? (
            <MiniEmpty
              icon={CalendarDays}
              title="No requests waiting"
              body="New booking requests will appear here with the couple's date, venue and note."
              href="/dashboard/vendor/services"
              cta="Review my services"
            />
          ) : (
            <ul className="space-y-2">
              {pending.map((booking) => (
                <li
                  key={booking._id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-background p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">
                      {booking.customerName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {booking.serviceName} · {formatDate(booking.eventDate)} ·{" "}
                      {booking.eventLocation}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                  <Link
                    href="/dashboard/vendor/bookings"
                    className="text-[11.5px] font-semibold text-primary hover:underline"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            title: "Publish a service",
            body: "Add photos, a price and a clear description.",
            href: "/dashboard/vendor/services/new",
            icon: Plus,
          },
          {
            title: "Manage listings",
            body: "Update prices, images and availability.",
            href: "/dashboard/vendor/services",
            icon: Files,
          },
          {
            title: "Answer requests",
            body: "Accept or decline pending bookings.",
            href: "/dashboard/vendor/bookings",
            icon: CalendarDays,
          },
        ].map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/30"
          >
            <item.icon aria-hidden="true" className="size-4 text-primary" />
            <p className="mt-3 text-[13px] font-semibold">{item.title}</p>
            <p className="mt-1 text-[11.5px] text-muted-foreground">{item.body}</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
              Continue
              <ArrowRight aria-hidden="true" className="size-3" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
