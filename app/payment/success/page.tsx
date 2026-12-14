import type { Metadata } from "next"

import { PaymentSuccess } from "@/components/payment/payment-success"

export const metadata: Metadata = { title: "Premium activated" }

type PageProps = {
  searchParams: Promise<{ session_id?: string }>
}

export default async function PaymentSuccessPage({ searchParams }: PageProps) {
  const { session_id } = await searchParams
  return <PaymentSuccess sessionId={session_id ?? ""} />
}
