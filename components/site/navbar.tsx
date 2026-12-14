"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ChevronDown, LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react"

import { Brand } from "@/components/site/brand"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { authClient, useSession, type SessionUser } from "@/lib/auth-client"
import { roleHomePath } from "@/lib/auth-roles"
import { initials } from "@/lib/config"

const links = [
  { label: "Home", href: "/" },
  { label: "Browse services", href: "/services" },
  { label: "Categories", href: "/#categories" },
  { label: "For vendors", href: "/#vendors" },
]

export function SiteNavbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user as SessionUser | undefined

  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close transient menus when the route changes. Adjusting state during
  // render (guarded by the previous value) is the documented React pattern
  // for resetting state on a prop change and avoids an extra effect pass.
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setMobileOpen(false)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [menuOpen])

  if (pathname.startsWith("/dashboard")) return null

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await authClient.signOut()
      setMenuOpen(false)
      setMobileOpen(false)
      router.push("/")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/85 backdrop-blur-xl">
      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Brand />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative text-[13.5px] font-medium text-foreground/70 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card py-1 pr-2.5 pl-1 transition-colors hover:border-primary/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-[11px] font-semibold text-primary">
                    {initials(user.name)}
                  </span>
                )}
                <span className="hidden max-w-28 truncate text-[13px] font-medium sm:block">
                  {user.name}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`size-3.5 text-muted-foreground transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 shadow-xl"
                >
                  <div className="flex items-center gap-3 rounded-xl px-2.5 py-2.5">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary">
                        {initials(user.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-[11.5px] text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="my-1 h-px bg-border" />
                  <MenuLink
                    href={roleHomePath(user.role)}
                    icon={LayoutDashboard}
                    label="Dashboard"
                    onSelect={() => setMenuOpen(false)}
                  />
                  <MenuLink
                    href="/dashboard/settings"
                    icon={Settings}
                    label="Profile settings"
                    onSelect={() => setMenuOpen(false)}
                  />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <LogOut aria-hidden="true" className="size-4" />
                    {signingOut ? "Signing out…" : "Log out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/sign-in"
                className="rounded-full px-3.5 py-2 text-[13.5px] font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-primary px-4 py-2 text-[13.5px] font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-px hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                Join WedPlan
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex size-9 flex-col items-center justify-center gap-1.5 rounded-full border border-border/70 lg:hidden"
          >
            <span
              className={`h-px w-4 bg-foreground transition-transform ${
                mobileOpen ? "translate-y-[3.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-4 bg-foreground transition-transform ${
                mobileOpen ? "-translate-y-[3.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border/60 bg-background lg:hidden">
          <nav aria-label="Mobile" className="container-page flex flex-col py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-2 py-3 text-[15px] font-medium text-foreground/80 transition-colors hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-border" />
            {user ? (
              <>
                <Link
                  href={roleHomePath(user.role)}
                  className="rounded-lg px-2 py-3 text-[15px] font-medium text-primary"
                >
                  Go to dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-lg px-2 py-3 text-left text-[15px] font-medium text-destructive"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="flex gap-2 py-2">
                <Link
                  href="/sign-in"
                  className="flex h-10 flex-1 items-center justify-center rounded-full border border-border text-sm font-medium"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="flex h-10 flex-1 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                >
                  Join WedPlan
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  )
}

function MenuLink({
  href,
  icon: Icon,
  label,
  onSelect,
}: {
  href: string
  icon: typeof UserRound
  label: string
  onSelect: () => void
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onSelect}
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
    >
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </Link>
  )
}
