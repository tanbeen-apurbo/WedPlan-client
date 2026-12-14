import type { Metadata } from "next"
import Link from "next/link"

import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"
import { getSafeInternalRedirect } from "@/lib/auth-roles"

export const metadata: Metadata = { title: "Create your account" }

type PageProps = {
  searchParams: Promise<{ error?: string; error_description?: string; redirect?: string }>
}

export default async function SignUpPage({ searchParams }: PageProps) {
  const params = await searchParams
  const redirectTo = getSafeInternalRedirect(params.redirect)
  const initialError = params.error
    ? params.error_description || "We could not complete that sign-in. Try again."
    : ""

  return (
    <AuthShell
      title="Create your WedPlan account"
      description="Choose how you are joining. Couples browse and book; vendors publish services and manage requests."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={
              redirectTo ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}` : "/sign-in"
            }
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm redirectTo={redirectTo} initialError={initialError} />
    </AuthShell>
  )
}
