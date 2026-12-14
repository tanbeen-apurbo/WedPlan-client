"use client"

import { Heart, Store } from "lucide-react"

import { AUTH_ROLE_DESCRIPTIONS } from "@/lib/auth-roles"
import { cn } from "@/lib/utils"

const options = [
  { value: "customer" as const, label: "I'm planning a wedding", icon: Heart },
  { value: "vendor" as const, label: "I offer wedding services", icon: Store },
]

export function RolePicker({
  value,
  onChange,
  disabled,
}: {
  value: "customer" | "vendor"
  onChange: (role: "customer" | "vendor") => void
  disabled?: boolean
}) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 text-[12px] font-semibold">I am joining as</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                active
                  ? "border-primary bg-primary/[0.06]"
                  : "border-border hover:border-primary/30 hover:bg-muted/60"
              )}
            >
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <option.icon aria-hidden="true" className="size-3.5" />
              </span>
              <span className="text-[12.5px] font-semibold">{option.label}</span>
              <span className="text-[10.5px] leading-snug text-muted-foreground">
                {AUTH_ROLE_DESCRIPTIONS[option.value]}
              </span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
