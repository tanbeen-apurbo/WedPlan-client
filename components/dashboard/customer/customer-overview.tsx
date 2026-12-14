"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CalendarCheck, CalendarDays, CheckCircle2, Clock, XCircle } from "lucide-react"

import { DashboardHeading, MiniEmpty, StatCard, StatusBadge } from "@/components/dashboard/ui"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { FALLBACK_IMAGE, formatDate } from "@/lib/config"
import type { Booking, CustomerStats } from "@/lib/types"

export function CustomerOverview() {
  const { data: session } = useSession()
  const user = session?.user as SessionUser | undefined

  const { data: statsData, loading: statsLoading } = useApi<{ stats: CustomerStats }>(
    "/api/stats/customer"
  )
  const { data: bookingsData, loading: bookingsLoading } = useApi<{
    bookings: Booking[]
  }>("/api/bookings/mine")

  const stats = statsData?.stats
  const recent = (bookingsData?.bookings ?? []).slice(0, 3)

  return (
    <div className="space-y-7">
      <DashboardHeading
        title={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Your shortlist, requests and vendor replies — all in one calm place."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[12.5px] font-semibold text-primary-foreground"
          >
            Browse services
            <ArrowRight aria-hidden="true" className="size-3.5" />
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
            <StatCard label="Booking requests" value={stats.total} icon={CalendarDays} tone="wine" />
            <StatCard label="Awaiting reply" value={stats.pending} icon={Clock} tone="gold" />
            <StatCard label="Accepted" value={stats.accepted} icon={CheckCircle2} />
            <StatCard label="Declined" value={stats.rejected} icon={XCircle} />
          </>
        )}
      </div>

      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border/60 px-5 py-4">
          <div>
            <h3 className="font-display text-[19px] font-medium">Recent requests</h3>
            <p className="text-[11.5px] text-muted-foreground">
              The last three requests you sent.
            </p>
          </div>
          <Link
            href="/dashboard/customer/bookings"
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
          ) : recent.length === 0 ? (
            <MiniEmpty
              icon={CalendarDays}
              title="No requests yet"
              body="When you find a service you love, send a booking request and it will appear here."
              href="/services"
              cta="Find a service"
            />
          ) : (
            <ul className="space-y-2">
              {recent.map((booking) => (
                <li
                  key={booking._id}
                  className="flex items-center gap-3 rounded-xl border border-border/60 bg-background p-2.5"
                >
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={booking.serviceImage || FALLBACK_IMAGE}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">
                      {booking.serviceName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {booking.vendorName} · {formatDate(booking.eventDate)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 via-card to-card p-5">
          <CalendarCheck aria-hidden="true" className="size-5 text-primary" />
          <h3 className="mt-3 font-display text-xl">Plan with a shortlist</h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
            Compare photographers, venues and florists side by side before you
            start sending dates.
          </p>
          <Link
            href="/services"
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary"
          >
            Open the directory
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <Clock aria-hidden="true" className="size-5 text-gold" />
          <h3 className="mt-3 font-display text-xl">Vendors usually reply in a day</h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
            Keep an eye on My bookings. You can cancel a request while it is still
            pending.
          </p>
          <Link
            href="/dashboard/customer/bookings"
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary"
          >
            View my bookings
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </section>
    </div>
  )
}
