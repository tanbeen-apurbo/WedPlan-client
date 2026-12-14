export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000"

export const CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_META: Record<
  Category,
  { blurb: string; image: string }
> = {
  "Photography & Videography": {
    blurb: "The frames you will keep coming back to.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
  },
  "Wedding Venues": {
    blurb: "Gardens, halls, and hidden courtyards.",
    image:
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80",
  },
  "Decoration & Florist": {
    blurb: "Florals, lighting, and tablescapes.",
    image:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80",
  },
  "Catering Services": {
    blurb: "Menus your guests will talk about.",
    image:
      "https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1000&q=80",
  },
  "Makeup & Styling": {
    blurb: "Calm mornings and looks that last.",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80",
  },
  "Wedding Fashion": {
    blurb: "Lehengas, gowns, and heirloom pieces.",
    image:
      "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=1000&q=80",
  },
}

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80"

export function formatMoney(value: number | string | undefined | null) {
  const amount = Number(value ?? 0)
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0)
}

export function formatDate(value: string | Date | undefined | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export function initials(name: string | undefined | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "WP"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export const STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-amber-500/12 text-amber-700 ring-amber-600/25 dark:text-amber-300",
  approved:
    "bg-emerald-500/12 text-emerald-700 ring-emerald-600/25 dark:text-emerald-300",
  accepted:
    "bg-emerald-500/12 text-emerald-700 ring-emerald-600/25 dark:text-emerald-300",
  rejected: "bg-rose-500/12 text-rose-700 ring-rose-600/25 dark:text-rose-300",
  cancelled: "bg-zinc-500/12 text-zinc-600 ring-zinc-500/25 dark:text-zinc-300",
  disabled: "bg-zinc-500/12 text-zinc-600 ring-zinc-500/25 dark:text-zinc-300",
  paid: "bg-emerald-500/12 text-emerald-700 ring-emerald-600/25 dark:text-emerald-300",
}
