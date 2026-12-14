import Link from "next/link"
import Image from "next/image"
import { CheckCircle2, Heart } from "lucide-react"

import { Brand } from "@/components/site/brand"

type AuthShellProps = {
  title: string
  description: string
  children: React.ReactNode
  footer: React.ReactNode
}

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <main className="container-page py-8 sm:py-12">
      <div className="grid overflow-hidden rounded-[1.75rem] border border-border/70 bg-card lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden min-h-[620px] overflow-hidden bg-[var(--wine-deep)] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85"
            alt=""
            fill
            sizes="45vw"
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#230c17] via-[#230c17]/55 to-[#230c17]/10" />
          <div className="relative flex h-full flex-col p-9 text-[#f9eef2]">
            <Link href="/" aria-label="WedPlan home" className="w-fit">
              <span className="font-display text-[24px] font-semibold">WedPlan</span>
            </Link>

            <div className="mt-auto">
              <p className="font-display text-[34px] leading-[1.15] text-balance">
                The good part of planning is finding people you trust.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Every vendor reviewed by our team",
                  "Requests, replies and dates in one place",
                  "Free to browse, free to ask",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13px] text-[#efd6df]"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-[var(--gold)]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-8 flex items-center gap-2 text-[11px] text-[#d8b8c4]">
              <Heart aria-hidden="true" className="size-3.5" />
              Made for thoughtful celebrations
            </p>
          </div>
        </aside>

        <section className="px-5 py-8 sm:px-10 sm:py-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-7 lg:hidden">
              <Brand compact />
            </div>
            <h1 className="text-balance text-3xl leading-[1.1] font-medium sm:text-[34px]">
              {title}
            </h1>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
              {description}
            </p>
            <div className="mt-7">{children}</div>
            <p className="mt-6 text-center text-[12.5px] text-muted-foreground">
              {footer}
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
