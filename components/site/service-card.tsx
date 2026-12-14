import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { FALLBACK_IMAGE, formatMoney, STATUS_STYLES } from "@/lib/config"
import type { Service } from "@/lib/types"
import { cn } from "@/lib/utils"

export function ServiceCard({
  service,
  showStatus = false,
  className,
}: {
  service: Service
  showStatus?: boolean
  className?: string
}) {
  const image = service.images?.[0] || FALLBACK_IMAGE

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_28px_50px_-32px_rgba(58,23,39,0.45)]",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={image}
          alt={service.serviceName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <span className="rounded-full bg-background/90 px-2.5 py-1 text-[10.5px] font-semibold text-foreground backdrop-blur-sm">
            {service.category}
          </span>
          {showStatus ? (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[10.5px] font-semibold capitalize ring-1 ring-inset",
                STATUS_STYLES[service.status]
              )}
            >
              {service.status}
            </span>
          ) : null}
        </div>
        <span className="absolute right-3 bottom-3 flex h-9 items-center rounded-full bg-foreground px-3.5 text-[12.5px] font-semibold text-background">
          {formatMoney(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-[11.5px] font-medium text-muted-foreground">
          {service.businessName || service.vendorName}
        </p>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[19px] leading-snug font-medium">
            <Link
              href={`/services/${service._id}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {service.serviceName}
            </Link>
          </h3>
          <ArrowUpRight
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
          />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="flex items-center gap-1 text-[12px] text-muted-foreground">
            <MapPin aria-hidden="true" className="size-3.5 text-gold" />
            {service.location}
          </span>
          {showStatus && !service.isActive ? (
            <Badge variant="outline">Paused</Badge>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[1.35rem] border border-border/70 bg-card">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-2.5 p-4">
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  )
}
