import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function SectionHeading({
  title,
  description,
  align = "left",
  action,
  className,
}: {
  title: string
  description?: string
  align?: "left" | "center"
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <span className="mb-3 block h-px w-12 bg-gold" aria-hidden="true" />
        <h2 className="text-balance text-3xl leading-[1.08] font-medium sm:text-[38px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 max-w-xl text-pretty text-[14.5px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      {Icon ? (
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      ) : null}
      <h3 className="font-display text-xl">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <span className="flex size-10 items-center justify-center">
        <span className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      </span>
      <span className="text-sm">{label}…</span>
    </div>
  )
}
