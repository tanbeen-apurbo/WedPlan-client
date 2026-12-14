"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { PageLoader } from "@/components/site/section"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { roleHomePath } from "@/lib/auth-roles"

export default function DashboardIndexPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user as SessionUser | undefined

  useEffect(() => {
    if (isPending) return
    if (!user) {
      router.replace("/sign-in?redirect=/dashboard")
      return
    }
    router.replace(roleHomePath(user.role))
  }, [isPending, router, user])

  return (
    <main className="flex min-h-screen items-center justify-center">
      <PageLoader label="Opening your dashboard" />
    </main>
  )
}
