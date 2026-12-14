"use client"

import { use } from "react"

import { ServiceForm } from "@/components/dashboard/vendor/service-form"

export default function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return <ServiceForm mode="edit" serviceId={id} />
}
