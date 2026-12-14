import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { STATUS_STYLES } from "@/lib/config"
import { cn } from "@/lib/utils"

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      className={cn("capitalize ring-1 ring-inset", STATUS_STYLES[status] ?? "")}
    >
      {status}
    </Badge>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  tone?: "default" | "gold" | "wine"
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11.5px] font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-full",
            tone === "gold" && "bg-accent/15 text-amber-700 dark:text-amber-300",
            tone === "wine" && "bg-primary/10 text-primary",
            tone === "default" && "bg-muted text-foreground/70"
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="mt-2 font-display text-[30px] leading-none font-medium">{value}</p>
      {hint ? <p className="mt-1.5 text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function DashboardHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-balance font-display text-[27px] leading-tight font-medium sm:text-[30px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function MiniEmpty({
  icon: Icon,
  title,
  body,
  href,
  cta,
}: {
  icon: LucideIcon
  title: string
  body: string
  href?: string
  cta?: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-9 text-center">
      <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <p className="mt-3 font-display text-lg">{title}</p>
      <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] text-muted-foreground">
        {body}
      </p>
      {href && cta ? (
        <Link
          href={href}
          className="mt-4 inline-flex h-9 items-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground"
        >
          {cta}
        </Link>
      ) : null}
    </div>
  )
}
