import type { Metadata } from "next"

import { PaymentCancel } from "@/components/payment/payment-cancel"

export const metadata: Metadata = { title: "Checkout cancelled" }

export default function PaymentCancelPage() {
  return <PaymentCancel />
}
