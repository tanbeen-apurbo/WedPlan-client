"use client"

import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Files,
  Store,
  Users,
  Wallet,
} from "lucide-react"

import { DashboardHeading, MiniEmpty, StatCard, StatusBadge } from "@/components/dashboard/ui"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { formatDate, formatMoney } from "@/lib/config"
import type { AdminStats, Service, Transaction } from "@/lib/types"

export function AdminOverview() {
  const { data: statsData, loading: statsLoading } = useApi<{ stats: AdminStats }>(
    "/api/stats/admin"
  )
  const { data: servicesData, loading: servicesLoading } = useApi<{
    services: Service[]
  }>("/api/admin/services?status=pending")
  const { data: txData, loading: txLoading } = useApi<{
    transactions: Transaction[]
  }>("/api/admin/transactions")

  const stats = statsData?.stats
  const pending = (servicesData?.services ?? []).slice(0, 4)
  const transactions = (txData?.transactions ?? []).slice(0, 4)

  return (
    <div className="space-y-7">
      <DashboardHeading
        title="Platform overview"
        description="Users, listings, bookings and verified Premium payments at a glance."
        action={
          <Link
            href="/dashboard/admin/services?status=pending"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[12.5px] font-semibold text-primary-foreground"
          >
            Review services
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statsLoading || !stats ? (
          Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-[112px] rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard label="Registered users" value={stats.totalUsers} icon={Users} tone="wine" />
            <StatCard label="Vendors" value={stats.totalVendors} icon={Store} />
            <StatCard label="Customers" value={stats.totalCustomers} icon={Users} />
            <StatCard label="Total services" value={stats.totalServices} icon={Files} />
            <StatCard label="Pending services" value={stats.pendingServices} icon={Clock} tone="gold" />
            <StatCard label="Booking requests" value={stats.totalBookings} icon={CalendarDays} />
            <StatCard label="Paid transactions" value={stats.totalTransactions} icon={CreditCard} />
            <StatCard
              label="Premium revenue"
              value={formatMoney(stats.revenue)}
              icon={Wallet}
              tone="gold"
            />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div>
              <h3 className="font-display text-[19px] font-medium">Awaiting review</h3>
              <p className="text-[11.5px] text-muted-foreground">
                Approve or reject new listings.
              </p>
            </div>
            <Link
              href="/dashboard/admin/services"
              className="text-[12px] font-semibold text-primary hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="p-3 sm:p-4">
            {servicesLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : pending.length === 0 ? (
              <MiniEmpty
                icon={CheckCircle2}
                title="Nothing waiting"
                body="Every submitted service has been reviewed."
              />
            ) : (
              <ul className="space-y-2">
                {pending.map((service) => (
                  <li
                    key={service._id}
                    className="flex items-center gap-3 rounded-xl border border-border/60 bg-background p-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold">
                        {service.serviceName}
                      </p>
                      <p className="truncate text-[10.5px] text-muted-foreground">
                        {service.businessName || service.vendorName} · {service.location}
                      </p>
                    </div>
                    <StatusBadge status={service.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div>
              <h3 className="font-display text-[19px] font-medium">Recent payments</h3>
              <p className="text-[11.5px] text-muted-foreground">
                Verified Premium transactions.
              </p>
            </div>
            <Link
              href="/dashboard/admin/transactions"
              className="text-[12px] font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="p-3 sm:p-4">
            {txLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <MiniEmpty
                icon={CreditCard}
                title="No payments yet"
                body="Premium payments verified by the server will appear here."
              />
            ) : (
              <ul className="space-y-2">
                {transactions.map((transaction) => (
                  <li
                    key={transaction._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold">
                        {transaction.vendorName || transaction.vendorEmail}
                      </p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {formatDate(transaction.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[12.5px] font-semibold">
                        {formatMoney(transaction.amount)}
                      </span>
                      <StatusBadge status={transaction.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
