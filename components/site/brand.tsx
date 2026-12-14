import Link from "next/link"

import { cn } from "@/lib/utils"

export function Brand({
  href = "/",
  className,
  compact = false,
}: {
  href?: string
  className?: string
  compact?: boolean
}) {
  return (
    <Link
      href={href}
      aria-label="WedPlan home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none",
        className
      )}
    >
      <span className="relative flex size-9 items-center justify-center">
        <svg
          viewBox="0 0 40 40"
          aria-hidden="true"
          className="size-9 overflow-visible"
        >
          <circle
            cx="15.5"
            cy="20"
            r="8.5"
            fill="none"
            stroke="var(--color-wine)"
            strokeWidth="1.6"
            className="transition-transform duration-500 group-hover:-translate-x-0.5"
          />
          <circle
            cx="24.5"
            cy="20"
            r="8.5"
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth="1.6"
            className="transition-transform duration-500 group-hover:translate-x-0.5"
          />
          <circle cx="20" cy="9" r="1.4" fill="var(--color-gold)" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[22px] font-semibold tracking-[-0.02em]">
          WedPlan
        </span>
        {!compact ? (
          <span className="mt-0.5 text-[9.5px] font-medium tracking-[0.22em] text-muted-foreground uppercase">
            Wedding market
          </span>
        ) : null}
      </span>
    </Link>
  )
}
