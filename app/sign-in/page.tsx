import type { Metadata } from "next"
import Link from "next/link"

import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"
import { getSafeInternalRedirect } from "@/lib/auth-roles"

export const metadata: Metadata = { title: "Sign in" }

type PageProps = {
  searchParams: Promise<{ error?: string; error_description?: string; redirect?: string }>
}

export default async function SignInPage({ searchParams }: PageProps) {
  const params = await searchParams
  const redirectTo = getSafeInternalRedirect(params.redirect)
  const initialError = params.error
    ? params.error_description || "We could not complete that sign-in. Try again."
    : ""

  return (
    <AuthShell
      title="Welcome back"
      description="Pick up your shortlist, booking requests and conversations with vendors."
      footer={
        <>
          New to WedPlan?{" "}
          <Link
            href={
              redirectTo ? `/sign-up?redirect=${encodeURIComponent(redirectTo)}` : "/sign-up"
            }
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm redirectTo={redirectTo} initialError={initialError} />
    </AuthShell>
  )
}
