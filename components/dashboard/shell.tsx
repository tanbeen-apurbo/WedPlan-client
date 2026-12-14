"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  CalendarDays,
  CreditCard,
  ExternalLink,
  Files,
  Gauge,
  Loader2,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"

import { Brand } from "@/components/site/brand"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { authClient, type SessionUser } from "@/lib/auth-client"
import { roleHomePath, AUTH_ROLE_LABELS } from "@/lib/auth-roles"
import { initials } from "@/lib/config"
import { cn } from "@/lib/utils"

type NavItem = { label: string; href: string; icon: LucideIcon }

const navByRole: Record<string, NavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: Gauge },
    { label: "My bookings", href: "/dashboard/customer/bookings", icon: CalendarDays },
    { label: "Profile settings", href: "/dashboard/settings", icon: Settings },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", icon: Gauge },
    { label: "My services", href: "/dashboard/vendor/services", icon: Files },
    { label: "Add service", href: "/dashboard/vendor/services/new", icon: Sparkles },
    { label: "Booking requests", href: "/dashboard/vendor/bookings", icon: CalendarDays },
    { label: "Subscription", href: "/dashboard/vendor/subscription", icon: CreditCard },
    { label: "Profile settings", href: "/dashboard/settings", icon: Settings },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: Gauge },
    { label: "Manage users", href: "/dashboard/admin/users", icon: Users },
    { label: "Manage services", href: "/dashboard/admin/services", icon: Files },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Profile settings", href: "/dashboard/settings", icon: Settings },
  ],
}

export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)

  const role = user.role && navByRole[user.role] ? user.role : "customer"
  const items = navByRole[role]
  const activeItem =
    [...items].sort((a, b) => b.href.length - a.href.length).find((item) =>
      item.href === "/dashboard/vendor"
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? items[0]

  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setMobileOpen(false)
  }

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [mobileOpen])

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await authClient.signOut()
      router.replace("/")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-18 shrink-0 items-center justify-between border-b border-sidebar-border px-5">
        <Brand compact />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-sidebar-border bg-background px-3 py-2.5">
        {user.image ? (
          <Image
            src={user.image}
            alt=""
            width={38}
            height={38}
            className="size-9.5 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-9.5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[11px] font-semibold text-primary">
            {initials(user.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold">{user.name}</p>
          <p className="truncate text-[10.5px] text-muted-foreground">
            {AUTH_ROLE_LABELS[role as keyof typeof AUTH_ROLE_LABELS] ?? "Member"}
          </p>
        </div>
        {role === "vendor" && user.premium ? (
          <Badge variant="gold" className="ml-auto shrink-0 px-1.5 py-0.5 text-[9px]">
            PRO
          </Badge>
        ) : null}
      </div>

      <nav aria-label="Dashboard" className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-1">
          {items.map((item) => {
            const active =
              item.href === "/dashboard/vendor"
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9.5 items-center gap-2.5 rounded-lg px-3 text-[12.5px] font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon aria-hidden="true" className="size-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ExternalLink aria-hidden="true" className="size-3.5" />
            View site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Log out"
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            {signingOut ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <LogOut aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#1b0f16]/55 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      <aside
        aria-label="Dashboard navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[280px] border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-18 shrink-0 items-center gap-3 border-b border-border/60 bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground lg:hidden"
          >
            <Menu aria-hidden="true" className="size-4" />
          </button>

          <div>
            <p className="text-[10.5px] text-muted-foreground">
              {AUTH_ROLE_LABELS[role as keyof typeof AUTH_ROLE_LABELS] ?? "Member"} dashboard
            </p>
            <h1 className="font-display text-[19px] leading-tight font-medium">
              {activeItem?.label ?? "Dashboard"}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {role === "vendor" && user.premium ? (
              <Badge variant="gold" className="hidden sm:inline-flex">
                <Sparkles aria-hidden="true" className="size-3" />
                Premium vendor
              </Badge>
            ) : null}
            <Link
              href={roleHomePath(role)}
              aria-label="Dashboard home"
              className="rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt=""
                  width={34}
                  height={34}
                  className="size-8.5 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-8.5 items-center justify-center rounded-full bg-primary/12 text-[10.5px] font-semibold text-primary">
                  {initials(user.name)}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
