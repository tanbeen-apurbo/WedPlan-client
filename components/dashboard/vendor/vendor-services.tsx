"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Eye, EyeOff, Files, MapPin, Pencil, Plus, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading, MiniEmpty as EmptyBlock, StatusBadge } from "@/components/dashboard/ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { api } from "@/lib/api"
import { FALLBACK_IMAGE, formatMoney } from "@/lib/config"
import type { Service } from "@/lib/types"

export function VendorServices() {
  const { data, loading, error, refetch } = useApi<{ services: Service[] }>(
    "/api/vendor/services"
  )
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const services = data?.services ?? []

  async function toggleAvailability(service: Service) {
    setBusyId(service._id)
    try {
      await api(`/api/services/${service._id}`, {
        method: "PATCH",
        body: { isActive: !service.isActive },
      })
      toast.success(
        service.isActive ? "Service paused." : "Service is available again."
      )
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update.")
    } finally {
      setBusyId(null)
    }
  }

  async function deleteService(service: Service) {
    await api(`/api/services/${service._id}`, { method: "DELETE" })
    toast.success("Service deleted.")
    await refetch()
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="My services"
        description="Everything you have published. Approved and available services appear in the public directory."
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

      <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card px-4 py-3">
        <p className="text-[12px] text-muted-foreground">
          <span className="font-semibold text-foreground">{services.length}</span>{" "}
          service{services.length === 1 ? "" : "s"} · Approved services with
          availability on are visible publicly.
        </p>
        <Link
          href="/dashboard/vendor/subscription"
          className="hidden shrink-0 items-center gap-1 text-[11.5px] font-semibold text-primary sm:flex"
        >
          <Sparkles aria-hidden="true" className="size-3.5" />
          Premium
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {error}
        </div>
      ) : services.length === 0 ? (
        <EmptyBlock
          icon={Files}
          title="No services yet"
          body="Publish your first service with photos, a price and a short description. It will be reviewed before going live."
          href="/dashboard/vendor/services/new"
          cta="Create a service"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => (
            <article
              key={service._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="relative aspect-[16/9] bg-muted">
                <Image
                  src={service.images?.[0] || FALLBACK_IMAGE}
                  alt={service.serviceName}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
                  <StatusBadge status={service.status} />
                  <Badge variant="outline" className="bg-background/90 backdrop-blur-sm">
                    {service.category}
                  </Badge>
                </div>
                {!service.isActive ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-background/55 text-[12px] font-semibold">
                    Paused
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-[19px] leading-tight">
                    {service.serviceName}
                  </h3>
                  <span className="shrink-0 font-display text-[18px] text-primary">
                    {formatMoney(service.price)}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-[11.5px] text-muted-foreground">
                  <MapPin aria-hidden="true" className="size-3 text-gold" />
                  {service.location}
                </p>
                <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                  {service.description}
                </p>

                {service.status === "rejected" ? (
                  <p className="mt-2 rounded-lg border border-rose-600/20 bg-rose-500/8 px-2.5 py-1.5 text-[10.5px] text-rose-700 dark:text-rose-300">
                    This listing was rejected. Edit it and save to resubmit for review.
                  </p>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <Link
                    href={`/dashboard/vendor/services/${service._id}/edit`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[11px] font-semibold hover:bg-muted"
                  >
                    <Pencil aria-hidden="true" className="size-3" />
                    Edit
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyId === service._id}
                    onClick={() => void toggleAvailability(service)}
                    className="h-8 rounded-full px-3 text-[11px]"
                  >
                    {service.isActive ? (
                      <EyeOff aria-hidden="true" className="size-3" />
                    ) : (
                      <Eye aria-hidden="true" className="size-3" />
                    )}
                    {service.isActive ? "Pause" : "Activate"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(service)}
                    className="ml-auto h-8 rounded-full px-3 text-[11px]"
                  >
                    <Trash2 aria-hidden="true" className="size-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this service?"
        description={
          deleteTarget
            ? `${deleteTarget.serviceName} will be removed permanently. Any existing booking requests keep their history.`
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
