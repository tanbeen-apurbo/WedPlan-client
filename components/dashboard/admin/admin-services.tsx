"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Check, Clock, MapPin, Search, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading, MiniEmpty, StatusBadge } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { api } from "@/lib/api"
import { FALLBACK_IMAGE, formatDate, formatMoney } from "@/lib/config"
import type { Service } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusFilters = ["all", "pending", "approved", "rejected", "disabled"] as const

export function AdminServices({ initialStatus = "all" }: { initialStatus?: string }) {
  const [search, setSearch] = useState("")
  const [debounced, setDebounced] = useState("")
  const [status, setStatus] = useState<(typeof statusFilters)[number]>(
    (statusFilters as readonly string[]).includes(initialStatus)
      ? (initialStatus as (typeof statusFilters)[number])
      : "all"
  )
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 320)
    return () => clearTimeout(timer)
  }, [search])

  const query = useMemo(() => {
    const params = new URLSearchParams()
    if (debounced) params.set("search", debounced)
    if (status !== "all") params.set("status", status)
    return params.toString()
  }, [debounced, status])

  const { data, loading, error, refetch } = useApi<{ services: Service[] }>(
    `/api/admin/services${query ? `?${query}` : ""}`,
    { deps: [query] }
  )

  const services = data?.services ?? []

  async function setServiceStatus(service: Service, nextStatus: string) {
    setBusyId(service._id)
    try {
      await api(`/api/admin/services/${service._id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      })
      toast.success(`Service ${nextStatus}.`)
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this service.")
    } finally {
      setBusyId(null)
    }
  }

  async function deleteService(service: Service) {
    await api(`/api/admin/services/${service._id}`, { method: "DELETE" })
    toast.success("Service deleted.")
    await refetch()
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="Manage services"
        description="Review submissions, approve listings, adjust availability and remove anything that breaks the guidelines."
      />

      <div className="rounded-2xl border border-border/70 bg-card p-4">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by service, vendor or location…"
            aria-label="Search services"
            className="h-10 pl-9"
          />
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {statusFilters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3 text-[11.5px] font-semibold capitalize transition-colors",
                status === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {error}
        </div>
      ) : services.length === 0 ? (
        <MiniEmpty
          icon={Clock}
          title="No services found"
          body="Try a different search term or status filter."
        />
      ) : (
        <ul className="space-y-3">
          {services.map((service) => (
            <li
              key={service._id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-24 sm:w-36">
                  <Image
                    src={service.images?.[0] || FALLBACK_IMAGE}
                    alt=""
                    fill
                    sizes="144px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-[19px] leading-tight">
                        {service.serviceName}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                        {service.businessName || service.vendorName} · {service.vendorEmail}
                      </p>
                    </div>
                    <StatusBadge status={service.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
                    <span>{service.category}</span>
                    <span className="flex items-center gap-1">
                      <MapPin aria-hidden="true" className="size-3 text-gold" />
                      {service.location}
                    </span>
                    <span>{formatMoney(service.price)}</span>
                    <span>Submitted {formatDate(service.createdAt)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/25 px-4 py-2.5">
                <p className="text-[10.5px] text-muted-foreground">
                  {service.isActive ? "Visible publicly when approved" : "Paused by vendor"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {service.status !== "approved" ? (
                    <Button
                      size="sm"
                      disabled={busyId === service._id}
                      onClick={() => void setServiceStatus(service, "approved")}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      <Check aria-hidden="true" className="size-3" />
                      Approve
                    </Button>
                  ) : null}
                  {service.status !== "rejected" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === service._id}
                      onClick={() => void setServiceStatus(service, "rejected")}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      <X aria-hidden="true" className="size-3" />
                      Reject
                    </Button>
                  ) : null}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(service)}
                    className="h-8 rounded-full px-3 text-[11px]"
                  >
                    <Trash2 aria-hidden="true" className="size-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this service?"
        description={
          deleteTarget
            ? `${deleteTarget.serviceName} will be permanently removed from the platform.`
            : ""
        }
        confirmLabel="Delete service"
        onConfirm={async () => {
          if (deleteTarget) await deleteService(deleteTarget)
        }}
      />
    </div>
  )
}
