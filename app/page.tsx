import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Heart,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react"

import { Hero } from "@/components/home/hero"
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal"
import { SectionHeading } from "@/components/site/section"
import { ServiceCard } from "@/components/site/service-card"
import { API_URL, CATEGORIES, CATEGORY_META } from "@/lib/config"
import type { Service } from "@/lib/types"

export const dynamic = "force-dynamic"

async function getFeaturedServices(): Promise<Service[]> {
  try {
    const response = await fetch(`${API_URL}/api/services/featured`, {
      cache: "no-store",
    })
    if (!response.ok) return []
    const data = (await response.json()) as { services?: Service[] }
    return data.services ?? []
  } catch {
    return []
  }
}

const whyCards = [
  {
    icon: BadgeCheck,
    title: "Reviewed before anything goes live",
    body: "Every vendor and listing is checked by our team, so you are not comparing unverified portfolios.",
  },
  {
    icon: Search,
    title: "One search across the whole day",
    body: "Venue, florals, food, photography and the outfit — filter by city and budget without six browser tabs.",
  },
  {
    icon: Heart,
    title: "Enquiries without the pressure",
    body: "Send a date, a place and a note. Vendors reply from their dashboard; you track every request in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Your details stay yours",
    body: "Contact information is only shared with the vendor you choose to book, never sold or broadcast.",
  },
]

const steps = [
  {
    title: "Make a shortlist",
    body: "Browse by category, city or price. Save the studios, venues and makers whose work feels like you.",
  },
  {
    title: "Send a request",
    body: "Pick your date, tell the vendor where the celebration is, and add a short note about what you need.",
  },
  {
    title: "Confirm together",
    body: "Track acceptances from your dashboard and finalise the details directly with your vendor.",
  },
]

const quotes = [
  {
    quote:
      "We found our photographer in a single evening. The request went straight to the studio and we had a reply the next morning — no email chains, no chasing.",
    name: "Nusrat & Farhan",
    meta: "Wedding in Dhaka",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
  },
  {
    quote:
      "WedPlan is the first place I send couples who want a calm, considered wedding. The briefs are clear and I can accept or decline from my phone.",
    name: "Mehjabin Chowdhury",
    meta: "Florist, Rosewood Events",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
  },
]

export default async function HomePage() {
  const featured = await getFeaturedServices()

  return (
    <main>
      <Hero />

      <section id="featured" className="container-page py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            title="Wedding services worth a closer look"
            description="A rotating edit of approved, currently available services from independent vendors across Bangladesh."
            action={
              <Link
                href="/services"
                className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-primary"
              >
                See all services
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-1"
                />
              </Link>
            }
          />
        </Reveal>

        {featured.length > 0 ? (
          <Stagger className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((service) => (
              <StaggerItem key={service._id} className="h-full">
                <ServiceCard service={service} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="mt-9 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
            <p className="font-display text-2xl">The edit is being refreshed</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              New services are reviewed before they appear here. Browse the full
              directory in the meantime.
            </p>
            <Link
              href="/services"
              className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Browse services
            </Link>
          </div>
        )}
      </section>

      <section
        id="categories"
        className="grain relative overflow-hidden bg-[var(--wine-deep)] py-16 text-[#f8eef1] sm:py-20"
      >
        <div className="container-page relative">
          <Reveal>
            <span className="mb-3 block h-px w-12 bg-[var(--gold)]" aria-hidden="true" />
            <h2 className="max-w-2xl text-balance text-3xl leading-[1.08] font-medium sm:text-[40px]">
              Every part of the day, in one considered place
            </h2>
            <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-[#e6cbd4]">
              Choose a category to meet the people behind it. Each listing shows
              the vendor, the price and where they work.
            </p>
          </Reveal>

          <div className="mt-9 grid auto-rows-[168px] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category, index) => {
              const meta = CATEGORY_META[category]
              return (
                <Reveal
                  key={category}
                  delay={index * 0.04}
                  className={
                    index === 0
                      ? "sm:col-span-2 lg:row-span-2 lg:auto-rows-auto"
                      : ""
                  }
                >
                  <Link
                    href={`/services?category=${encodeURIComponent(category)}`}
                    className={`group relative flex h-full min-h-[168px] overflow-hidden rounded-2xl border border-white/10 ${
                      index === 0 ? "lg:min-h-[348px]" : ""
                    }`}
                  >
                    <Image
                      src={meta.image}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1c0913]/85 via-[#1c0913]/25 to-transparent" />
                    <div className="relative mt-auto flex w-full items-end justify-between gap-3 p-4">
                      <div>
                        <p className="font-display text-[19px] leading-tight font-medium">
                          {category}
                        </p>
                        <p className="mt-1 text-[11.5px] text-[#e3c6cf]">
                          {meta.blurb}
                        </p>
                      </div>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition-colors group-hover:border-[var(--gold)] group-hover:bg-[var(--gold)] group-hover:text-[#2a1220]">
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <span className="mb-3 block h-px w-12 bg-gold" aria-hidden="true" />
            <h2 className="text-balance text-3xl leading-[1.08] font-medium sm:text-[40px]">
              Why couples plan with WedPlan
            </h2>
            <p className="mt-4 max-w-md text-pretty text-[14.5px] leading-relaxed text-muted-foreground">
              Weddings are made of small decisions. We keep the discovery part
              simple so you can spend your energy on the people and the day
              itself.
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-4">
              {[
                { value: "340+", label: "Verified vendors" },
                { value: "1,240+", label: "Couples planning" },
                { value: "18", label: "Cities covered" },
                { value: "4.9", label: "Average rating" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border/70 bg-card px-4 py-3.5"
                >
                  <dt className="text-[11.5px] text-muted-foreground">{stat.label}</dt>
                  <dd className="mt-1 font-display text-[26px] leading-none">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-2">
            {whyCards.map((card, index) => (
              <Reveal key={card.title} delay={index * 0.05}>
                <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <card.icon aria-hidden="true" className="size-[18px]" />
                  </span>
                  <h3 className="mt-4 font-display text-[18px] leading-snug font-medium">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {card.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-border/60 bg-card/50 py-16 sm:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              title="A quieter way from browsing to booked"
              description="Three steps, no back-and-forth until you actually want it."
            />
          </Reveal>

          <div className="relative mt-10 grid gap-8 md:grid-cols-3">
            <div
              aria-hidden="true"
              className="absolute top-[26px] right-[12%] left-[12%] hidden h-px bg-border md:block"
            />
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.08} className="relative">
                <div className="flex size-13 items-center justify-center rounded-full border border-border bg-background font-display text-[20px] text-primary">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <h3 className="mt-4 font-display text-[21px] leading-snug font-medium">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-[13.5px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="vendors" className="container-page py-16 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <span className="mb-3 block h-px w-12 bg-gold" aria-hidden="true" />
            <h2 className="text-balance text-3xl leading-[1.08] font-medium sm:text-[40px]">
              Your work deserves a quieter storefront
            </h2>
            <p className="mt-4 max-w-lg text-pretty text-[14.5px] leading-relaxed text-muted-foreground">
              Publish your services, receive booking requests with the date and
              venue already attached, and answer from one dashboard. Start free,
              upgrade when your calendar fills.
            </p>

            <ul className="mt-6 space-y-3">
              {[
                "Three active listings on the Free plan",
                "Unlimited listings and a Premium badge after upgrading",
                "Booking requests, acceptances and declines in one inbox",
                "Admin review keeps the directory trusted",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13.5px]">
                  <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/sign-up"
                className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Join as a vendor
              </Link>
              <Link
                href="/dashboard/vendor/subscription"
                className="inline-flex h-11 items-center rounded-full border border-border px-5 text-[13.5px] font-semibold transition-colors hover:bg-muted"
              >
                See Premium
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="order-1 lg:order-2">
            <div className="relative mx-auto max-w-[480px]">
              <div className="arch relative aspect-[4/5] overflow-hidden border border-border/60 bg-muted">
                <Image
                  src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1100&q=85"
                  alt="A florist arranging a wedding tablescape"
                  fill
                  sizes="(max-width: 1024px) 90vw, 480px"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-5 left-4 rounded-xl border border-border/70 bg-background px-4 py-3 shadow-lg sm:left-8">
                <p className="flex items-center gap-2 text-[12px] font-semibold">
                  <CalendarCheck aria-hidden="true" className="size-4 text-primary" />
                  Next request
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  14 March · Garden estate · Dhaka
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-border/60 bg-card/40 py-16 sm:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              title="Notes from the people who used it"
              align="center"
            />
          </Reveal>
          <div className="mt-9 grid gap-4 md:grid-cols-2">
            {quotes.map((quote, index) => (
              <Reveal key={quote.name} delay={index * 0.08}>
                <figure className="flex h-full flex-col rounded-2xl border border-border/70 bg-background p-6 sm:p-7">
                  <span className="flex gap-0.5" aria-label="5 out of 5">
                    {Array.from({ length: 5 }).map((_, star) => (
                      <Star key={star} className="size-3.5 fill-gold text-gold" />
                    ))}
                  </span>
                  <blockquote className="mt-4 font-display text-[21px] leading-[1.45] text-pretty sm:text-[23px]">
                    “{quote.quote}”
                  </blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 pt-5">
                    <Image
                      src={quote.image}
                      alt=""
                      width={38}
                      height={38}
                      className="size-9 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-[12.5px] font-semibold">{quote.name}</p>
                      <p className="text-[11.5px] text-muted-foreground">{quote.meta}</p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-[2rem] bg-[var(--wine)] px-6 py-12 text-[#fdf3f5] sm:px-10 sm:py-14 lg:px-14">
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-16 size-72 rounded-full bg-[var(--gold)]/25 blur-2xl"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <h2 className="max-w-xl text-balance text-3xl leading-[1.06] font-medium sm:text-[42px]">
                  Start with the part that matters
                </h2>
                <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-[#f0d3dc]">
                  Browse the directory today. Create an account when you are ready
                  to send your first booking request.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/services"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#fdf3f5] px-5 text-[13.5px] font-semibold text-[#4a1526] transition-colors hover:bg-white"
                  >
                    Explore services
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  <Link
                    href="/sign-up"
                    className="inline-flex h-11 items-center rounded-full border border-white/30 px-5 text-[13.5px] font-semibold transition-colors hover:bg-white/10"
                  >
                    Create an account
                  </Link>
                </div>
              </div>
              <div className="hidden justify-self-end lg:block">
                <div className="arch-sm relative h-56 w-44 overflow-hidden border border-white/20">
                  <Image
                    src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80"
                    alt=""
                    fill
                    sizes="176px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  )
}
