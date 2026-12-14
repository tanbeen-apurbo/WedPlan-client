"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertOctagon, RotateCcw } from "lucide-react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Surface the digest in the console so support can trace the incident.
    console.error("[wedplan] route error", error)
  }, [error])

  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 text-center shadow-[0_30px_70px_-50px_rgba(58,23,39,0.6)] sm:p-9">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5">
          <AlertOctagon aria-hidden="true" className="size-8" />
        </span>
        <h1 className="mt-5 text-balance font-display text-[30px] leading-[1.1] font-medium">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
          An unexpected error interrupted this page. You can try again — nothing you saved
          has been lost.
        </p>
        {error.digest ? (
          <p className="mt-2 text-[10.5px] text-muted-foreground">
            Reference: {error.digest}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Try again
          </button>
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
