import type { Metadata } from "next"

import { ServiceForm } from "@/components/dashboard/vendor/service-form"

export const metadata: Metadata = { title: "Add service" }

export default function AddServicePage() {
  return <ServiceForm mode="create" />
}
