"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mail, MapPin, Phone } from "lucide-react"

import { Brand } from "@/components/site/brand"

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname.startsWith("/dashboard")) return null

  return (
    <footer className="border-t border-border/60 bg-card/60">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Brand />
          <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-muted-foreground">
            A quieter way to plan a wedding. Discover independent photographers,
            florists, venues, and makers — then book them directly.
          </p>
          <div className="mt-5 flex gap-2">
            <SocialLink href="https://instagram.com" label="Instagram" icon={InstagramIcon} />
            <SocialLink href="https://facebook.com" label="Facebook" icon={FacebookIcon} />
          </div>
        </div>

        <FooterColumn
          title="Explore"
          links={[
            { label: "Home", href: "/" },
            { label: "Browse services", href: "/services" },
            { label: "Categories", href: "/#categories" },
            { label: "How it works", href: "/#how-it-works" },
          ]}
        />

        <FooterColumn
          title="For vendors"
          links={[
            { label: "Join as a vendor", href: "/sign-up" },
            { label: "Vendor dashboard", href: "/dashboard/vendor" },
            { label: "Premium plan", href: "/dashboard/vendor/subscription" },
            { label: "Vendor stories", href: "/#vendors" },
          ]}
        />

        <div>
          <h2 className="font-display text-[15px] font-semibold">Say hello</h2>
          <ul className="mt-4 space-y-3 text-[13px] text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
              <a href="mailto:hello@wedplan.com" className="hover:text-foreground">
                hello@wedplan.com
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
              <a href="tel:+8801700000000" className="hover:text-foreground">
                +880 1700 000 000
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>House 12, Road 5, Dhanmondi, Dhaka 1205</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-[12px] text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} WedPlan. Made for thoughtful celebrations.</p>
          <p>Dhaka · Chattogram · Sylhet · Cox&apos;s Bazar</p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: { label: string; href: string }[]
}) {
  return (
    <div>
      <h2 className="font-display text-[15px] font-semibold">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SocialLink({
  href,
  label,
  icon: Icon,
}: {
  href: string
  label: string
  icon: (props: { className?: string }) => React.JSX.Element
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
    >
      <Icon aria-hidden="true" className="size-3.5" />
    </a>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1Z" />
    </svg>
  )
}
