import type { Metadata } from "next"
import Link from "next/link"
import { LockKeyhole, ShieldAlert } from "lucide-react"

export const metadata: Metadata = { title: "Access restricted" }

type PageProps = {
  searchParams: Promise<{ reason?: string }>
}

export default async function UnauthorizedPage({ searchParams }: PageProps) {
  const { reason } = await searchParams
  const blocked = reason === "blocked"

  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 text-center shadow-[0_30px_70px_-50px_rgba(58,23,39,0.6)] sm:p-9">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
          {blocked ? (
            <ShieldAlert aria-hidden="true" className="size-8" />
          ) : (
            <LockKeyhole aria-hidden="true" className="size-8" />
          )}
        </span>
        <h1 className="mt-5 text-balance font-display text-[30px] leading-[1.1] font-medium">
          {blocked ? "This account is blocked" : "You do not have access to this page"}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
          {blocked
            ? "WedPlan support has restricted this account. If you think this is a mistake, contact us at hello@wedplan.com and we will review it."
            : "Your account does not have permission to view this area. Sign in with the right account or return to the homepage."}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to home
          </Link>
          <Link
            href={blocked ? "mailto:hello@wedplan.com" : "/sign-in"}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border px-5 text-[13px] font-semibold transition-colors hover:bg-muted"
          >
            {blocked ? "Contact support" : "Sign in"}
          </Link>
        </div>
      </div>
    </main>
  )
}
