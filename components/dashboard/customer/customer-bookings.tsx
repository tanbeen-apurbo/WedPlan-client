"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { CalendarDays, MapPin, MessageSquare, Search } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading, StatusBadge } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { api } from "@/lib/api"
import { FALLBACK_IMAGE, formatDate, formatMoney } from "@/lib/config"
import type { Booking } from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs = ["all", "pending", "accepted", "rejected", "cancelled"] as const
type Tab = (typeof tabs)[number]

export function CustomerBookings() {
  const { data, loading, error, refetch } = useApi<{ bookings: Booking[] }>(
    "/api/bookings/mine"
  )
  const [tab, setTab] = useState<Tab>("all")
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)

  const bookings = useMemo(() => data?.bookings ?? [], [data])
  const filtered = useMemo(
    () => (tab === "all" ? bookings : bookings.filter((b) => b.status === tab)),
    [bookings, tab]
  )

  async function cancelBooking(booking: Booking) {
    await api(`/api/bookings/${booking._id}/cancel`, { method: "PATCH" })
    toast.success("Booking request cancelled.")
    await refetch()
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="My bookings"
        description="Every request you have sent, with the vendor's reply. You can cancel a request while it is still pending."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[12.5px] font-semibold text-primary-foreground"
          >
            Find another service
          </Link>
        }
      />

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((item) => {
          const count =
            item === "all"
              ? bookings.length
              : bookings.filter((booking) => booking.status === item).length
          return (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-semibold capitalize transition-colors",
                tab === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {item}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9.5px]",
                  tab === item ? "bg-primary-foreground/20" : "bg-muted"
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
          <Search aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
          <p className="mt-3 font-display text-xl">
            {bookings.length === 0 ? "No requests yet" : `No ${tab} requests`}
          </p>
          <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] text-muted-foreground">
            {bookings.length === 0
              ? "Find a service you love and send your first booking request."
              : "Try another filter to see the rest of your requests."}
          </p>
          {bookings.length === 0 ? (
            <Link
              href="/services"
              className="mt-4 inline-flex h-9 items-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground"
            >
              Browse services
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((booking) => (
            <li
              key={booking._id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-20 sm:w-28">
                  <Image
                    src={booking.serviceImage || FALLBACK_IMAGE}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-[19px] leading-tight">
                        {booking.serviceName}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                        {booking.vendorName} · {booking.category}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[11.5px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-3.5 text-gold" />
                      {formatDate(booking.eventDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="size-3.5 text-gold" />
                      {booking.eventLocation}
                    </span>
                    <span>{formatMoney(booking.price)}</span>
                    <span>Requested {formatDate(booking.createdAt)}</span>
                  </div>

                  {booking.message ? (
                    <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-muted/60 px-2.5 py-2 text-[11.5px] leading-relaxed text-muted-foreground">
                      <MessageSquare aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                      {booking.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/25 px-4 py-2.5">
                <p className="text-[10.5px] text-muted-foreground">
                  Booking reference {booking._id.slice(-8)}
                </p>
                <div className="flex gap-2">
                  <Link
                    href={`/services/${booking.serviceId}`}
                    className="inline-flex h-8 items-center rounded-full border border-border bg-background px-3 text-[11px] font-semibold hover:bg-muted"
                  >
                    View service
                  </Link>
                  {booking.status === "pending" ? (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setCancelTarget(booking)}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      Cancel request
                    </Button>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel this booking request?"
        description={
          cancelTarget
            ? `${cancelTarget.serviceName} on ${formatDate(
                cancelTarget.eventDate
              )} will be withdrawn. The vendor will no longer see it as pending.`
            : ""
        }
        confirmLabel="Cancel request"
        onConfirm={async () => {
          if (cancelTarget) await cancelBooking(cancelTarget)
        }}
      />
    </div>
  )
}
