"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/shell"
import { PageLoader } from "@/components/site/section"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { roleHomePath } from "@/lib/auth-roles"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user as SessionUser | undefined

  const section = pathname.split("/")[2] ?? ""
  const role = user?.role ?? ""

  const allowed =
    Boolean(user) &&
    user?.isBlocked !== true &&
    (section === "" ||
      section === "settings" ||
      section === role)

  useEffect(() => {
    if (isPending) return

    if (!user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`)
      return
    }
    if (user.isBlocked) {
      router.replace("/unauthorized?reason=blocked")
      return
    }
    if (pathname === "/dashboard") {
      router.replace(roleHomePath(user.role))
      return
    }
    if (section && section !== "settings" && section !== user.role) {
      router.replace(roleHomePath(user.role))
    }
  }, [isPending, pathname, router, section, user])

  if (isPending || !user || !allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <PageLoader label="Checking your account" />
      </main>
    )
  }

  return <DashboardShell user={user}>{children}</DashboardShell>
}
