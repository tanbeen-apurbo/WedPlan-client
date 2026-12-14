import type { Metadata } from "next"

import { AdminServices } from "@/components/dashboard/admin/admin-services"

export const metadata: Metadata = { title: "Manage services" }

type PageProps = {
  searchParams: Promise<{ status?: string }>
}

export default async function AdminServicesPage({ searchParams }: PageProps) {
  const { status } = await searchParams
  return <AdminServices initialStatus={status ?? "all"} />
}
