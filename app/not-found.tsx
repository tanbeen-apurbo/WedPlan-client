import Link from "next/link"
import { Compass } from "lucide-react"

export default function NotFound() {
  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 text-center shadow-[0_30px_70px_-50px_rgba(58,23,39,0.6)] sm:p-9">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
          <Compass aria-hidden="true" className="size-8" />
        </span>
        <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
          404 · Page not found
        </p>
        <h1 className="mt-2 text-balance font-display text-[32px] leading-[1.1] font-medium">
          This page slipped away
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
          The link may be outdated, or the service you are looking for is no longer
          listed. Let&apos;s get you back to something beautiful.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/services"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse services
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border px-5 text-[13px] font-semibold transition-colors hover:bg-muted"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
