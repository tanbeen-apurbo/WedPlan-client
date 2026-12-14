"use client"

import { CreditCard, ShieldCheck, Wallet } from "lucide-react"

import { DashboardHeading, MiniEmpty, StatCard, StatusBadge } from "@/components/dashboard/ui"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { formatDate, formatMoney } from "@/lib/config"
import type { Transaction } from "@/lib/types"

export function AdminTransactions() {
  const { data, loading, error } = useApi<{ transactions: Transaction[] }>(
    "/api/admin/transactions"
  )

  const transactions = data?.transactions ?? []
  const paid = transactions.filter((transaction) => transaction.status === "paid")
  const revenue = paid.reduce((total, transaction) => total + Number(transaction.amount || 0), 0)

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="Transactions"
        description="Read-only record of Premium payments verified directly with Stripe. Payment status cannot be edited here."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Paid transactions" value={paid.length} icon={CreditCard} tone="wine" />
        <StatCard label="Total records" value={transactions.length} icon={ShieldCheck} />
        <StatCard label="Verified revenue" value={formatMoney(revenue)} icon={Wallet} tone="gold" />
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[64px] rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {error}
        </div>
      ) : transactions.length === 0 ? (
        <MiniEmpty
          icon={CreditCard}
          title="No transactions yet"
          body="When a vendor upgrades to Premium and the server verifies their Stripe payment, the record will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
          <div className="hidden grid-cols-[1.5fr_0.8fr_0.7fr_0.9fr] gap-3 border-b border-border/60 bg-muted/40 px-4 py-2.5 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase md:grid">
            <span>Vendor</span>
            <span>Plan</span>
            <span>Amount</span>
            <span className="text-right">Date</span>
          </div>
          <ul className="divide-y divide-border/60">
            {transactions.map((transaction) => (
              <li
                key={transaction._id}
                className="grid grid-cols-1 gap-2 px-4 py-3 md:grid-cols-[1.5fr_0.8fr_0.7fr_0.9fr] md:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold">
                    {transaction.vendorName || transaction.vendorEmail}
                  </p>
                  <p className="truncate text-[10.5px] text-muted-foreground">
                    {transaction.stripeSessionId.slice(-16)}
                  </p>
                </div>
                <div>
                  <span className="text-[12px] font-medium capitalize">{transaction.plan}</span>
                  <StatusBadge status={transaction.status} />
                </div>
                <div className="text-[12.5px] font-semibold">
                  {formatMoney(transaction.amount)}
                  <span className="ml-1 text-[10px] font-normal text-muted-foreground uppercase">
                    {transaction.currency}
                  </span>
                </div>
                <div className="text-[11.5px] text-muted-foreground md:text-right">
                  {formatDate(transaction.createdAt)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
