"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { CalendarDays, Check, Loader2, Mail, MapPin, MessageSquare, X } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading, StatusBadge } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { api } from "@/lib/api"
import { FALLBACK_IMAGE, formatDate, initials } from "@/lib/config"
import type { Booking } from "@/lib/types"
import { cn } from "@/lib/utils"

const tabs = ["pending", "accepted", "rejected", "all"] as const
type Tab = (typeof tabs)[number]

export function VendorBookings() {
  const { data, loading, error, refetch } = useApi<{ bookings: Booking[] }>(
    "/api/vendor/bookings"
  )
  const [tab, setTab] = useState<Tab>("pending")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null)

  const bookings = data?.bookings ?? []
  const filtered = tab === "all" ? bookings : bookings.filter((b) => b.status === tab)

  async function updateStatus(booking: Booking, status: "accepted" | "rejected") {
    setBusyId(booking._id)
    try {
      await api(`/api/vendor/bookings/${booking._id}`, {
        method: "PATCH",
        body: { status },
      })
      toast.success(
        status === "accepted"
          ? "Booking accepted. The couple can see it now."
          : "Booking declined."
      )
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this request.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="Booking requests"
        description="Every request for your services, with the couple's date, venue and note."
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
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
          <CalendarDays aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
          <p className="mt-3 font-display text-xl">
            {bookings.length === 0 ? "No booking requests yet" : `No ${tab} requests`}
          </p>
          <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] text-muted-foreground">
            {bookings.length === 0
              ? "Once couples request your services, their dates and notes will appear here."
              : "Switch tabs to see your other requests."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((booking) => (
            <li
              key={booking._id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-28">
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
                    <div className="flex items-center gap-2.5">
                      {booking.customerImage ? (
                        <Image
                          src={booking.customerImage}
                          alt=""
                          width={34}
                          height={34}
                          className="size-8.5 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex size-8.5 items-center justify-center rounded-full bg-primary/12 text-[10px] font-semibold text-primary">
                          {initials(booking.customerName)}
                        </span>
                      )}
                      <div>
                        <p className="text-[13px] font-semibold">{booking.customerName}</p>
                        <p className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                          <Mail aria-hidden="true" className="size-3" />
                          {booking.customerEmail}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>

                  <p className="mt-2.5 text-[13px] font-semibold">{booking.serviceName}</p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CalendarDays aria-hidden="true" className="size-3.5 text-gold" />
                      {formatDate(booking.eventDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin aria-hidden="true" className="size-3.5 text-gold" />
                      {booking.eventLocation}
                    </span>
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
                <Link
                  href={`/services/${booking.serviceId}`}
                  className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                  Booking {booking._id.slice(-8)}
                </Link>
                {booking.status === "pending" ? (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === booking._id}
                      onClick={() => setRejectTarget(booking)}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      <X aria-hidden="true" className="size-3" />
                      Decline
                    </Button>
                    <Button
                      size="sm"
                      disabled={busyId === booking._id}
                      onClick={() => void updateStatus(booking, "accepted")}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      {busyId === booking._id ? (
                        <Loader2 aria-hidden="true" className="size-3 animate-spin" />
                      ) : (
                        <Check aria-hidden="true" className="size-3" />
                      )}
                      Accept
                    </Button>
                  </div>
                ) : (
                  <p className="text-[10.5px] text-muted-foreground">
                    Processed {formatDate(booking.createdAt)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Decline this booking request?"
        description={
          rejectTarget
            ? `${rejectTarget.customerName} asked for ${rejectTarget.serviceName} on ${formatDate(
                rejectTarget.eventDate
              )}. Declining is final for this request.`
            : ""
        }
        confirmLabel="Decline request"
        onConfirm={async () => {
          if (rejectTarget) await updateStatus(rejectTarget, "rejected")
        }}
      />
    </div>
  )
}
