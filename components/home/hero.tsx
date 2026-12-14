"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight, BadgeCheck, Star } from "lucide-react"

const ease = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const reduce = useReducedMotion()

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease },
        }

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 55% 45% at 8% 4%, color-mix(in oklab, var(--color-wine) 12%, transparent), transparent 70%)",
            "radial-gradient(ellipse 45% 40% at 100% 20%, color-mix(in oklab, var(--color-gold) 14%, transparent), transparent 70%)",
          ].join(", "),
        }}
      />

      <div className="container-page grid items-center gap-12 py-12 lg:grid-cols-[1.03fr_0.97fr] lg:gap-16 lg:py-20">
        <div>
          <motion.p
            {...rise(0)}
            className="flex items-center gap-3 text-[12.5px] font-medium text-muted-foreground"
          >
            <span aria-hidden="true" className="h-px w-9 bg-gold" />
            Thoughtful weddings, beautifully sourced
          </motion.p>

          <motion.h1
            {...rise(0.08)}
            className="mt-5 text-balance text-[clamp(2.75rem,5.6vw,4.6rem)] leading-[0.99] font-medium"
          >
            Find the people who make the day{" "}
            <em className="font-normal text-primary not-italic">feel like yours.</em>
          </motion.h1>

          <motion.p
            {...rise(0.16)}
            className="mt-6 max-w-lg text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base"
          >
            Photographers, venues, florists, caterers and makers — all reviewed by
            WedPlan. Shortlist what you love and send a booking request in a few
            minutes.
          </motion.p>

          <motion.div {...rise(0.24)} className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-primary px-6 text-[14px] font-semibold text-primary-foreground shadow-[0_16px_30px_-16px_rgba(110,29,51,0.8)] transition-all hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              Explore wedding services
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-12 items-center rounded-full border border-foreground/15 px-6 text-[14px] font-semibold transition-colors hover:border-primary/40 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              List your services
            </Link>
          </motion.div>

          <motion.div {...rise(0.32)} className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {[
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80",
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80",
                ].map((src, index) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
                    width={34}
                    height={34}
                    className="size-8.5 rounded-full border-2 border-background object-cover"
                    style={{ zIndex: 3 - index }}
                  />
                ))}
              </div>
              <div>
                <p className="text-[12.5px] font-semibold">1,240+ couples</p>
                <p className="text-[11.5px] text-muted-foreground">planning with WedPlan</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3.5 fill-gold text-gold" />
                ))}
              </span>
              <span className="text-[12px] text-muted-foreground">4.9 from 860 reviews</span>
            </div>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          <motion.div
            initial={reduce ? undefined : { opacity: 0, scale: 0.96, y: 18 }}
            animate={reduce ? undefined : { opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease }}
            className="arch relative aspect-[4/5] overflow-hidden border border-border/60 bg-muted shadow-[0_40px_80px_-50px_rgba(58,23,39,0.7)]"
          >
            <Image
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85"
              alt="A couple photographed in soft evening light"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 520px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a101c]/45 via-transparent to-transparent" />
          </motion.div>

          <motion.div
            initial={reduce ? undefined : { opacity: 0, x: -16, y: 16 }}
            animate={reduce ? undefined : { opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease }}
            className="absolute -bottom-7 -left-2 hidden w-40 overflow-hidden rounded-2xl border-4 border-background bg-muted shadow-xl sm:block"
          >
            <Image
              src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=500&q=80"
              alt="A candlelit wedding tablescape"
              width={320}
              height={360}
              className="h-36 w-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={reduce ? undefined : { opacity: 0, x: 18 }}
            animate={reduce ? undefined : { opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}
            className="absolute top-8 -right-2 rounded-2xl border border-border/70 bg-background/95 px-3.5 py-3 shadow-lg backdrop-blur-sm sm:-right-6"
          >
            <p className="flex items-center gap-1.5 text-[11.5px] font-semibold">
              <BadgeCheck aria-hidden="true" className="size-4 text-primary" />
              Every vendor reviewed
            </p>
            <p className="mt-1 text-[10.5px] text-muted-foreground">
              Approved before it goes live
            </p>
          </motion.div>
        </div>
      </div>

      <Marquee />
    </section>
  )
}

const marqueeItems = [
  "Photography",
  "Venues",
  "Florals",
  "Catering",
  "Makeup",
  "Fashion",
  "Videography",
  "Tablescapes",
]

function Marquee() {
  return (
    <div className="border-y border-border/60 bg-card/40 py-4">
      <div className="flex overflow-hidden">
        <div className="animate-marquee flex w-max shrink-0 items-center">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex items-center"
            >
              {marqueeItems.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center">
                  <span className="px-6 font-display text-[15px] text-foreground/70">
                    {item}
                  </span>
                  <span className="size-1 rounded-full bg-gold" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
