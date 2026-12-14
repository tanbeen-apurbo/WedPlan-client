"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Ban, Search, ShieldCheck, UserCheck, Users } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading, MiniEmpty } from "@/components/dashboard/ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { api } from "@/lib/api"
import { initials } from "@/lib/config"
import type { UserRecord } from "@/lib/types"
import { cn } from "@/lib/utils"

const roleFilters = ["all", "customer", "vendor", "admin"] as const

export function AdminUsers() {
  const [search, setSearch] = useState("")
  const [debounced, setDebounced] = useState("")
  const [role, setRole] = useState<(typeof roleFilters)[number]>("all")
  const [blockTarget, setBlockTarget] = useState<UserRecord | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 320)
    return () => clearTimeout(timer)
  }, [search])

  const query = useMemo(() => {
    const params = new URLSearchParams()
    if (debounced) params.set("search", debounced)
    if (role !== "all") params.set("role", role)
    return params.toString()
  }, [debounced, role])

  const { data, loading, error, refetch } = useApi<{ users: UserRecord[] }>(
    `/api/admin/users${query ? `?${query}` : ""}`,
    { deps: [query] }
  )

  const users = data?.users ?? []

  async function toggleBlock(user: UserRecord) {
    await api(`/api/admin/users/${user.id}/block`, {
      method: "PATCH",
      body: { blocked: !user.isBlocked },
    })
    toast.success(user.isBlocked ? "User unblocked." : "User blocked.")
    await refetch()
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="Manage users"
        description="Search registered accounts, review roles and block access when necessary."
      />

      <div className="rounded-2xl border border-border/70 bg-card p-4">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email…"
            aria-label="Search users"
            className="h-10 pl-9"
          />
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {roleFilters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3 text-[11.5px] font-semibold capitalize transition-colors",
                role === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-[68px] rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {error}
        </div>
      ) : users.length === 0 ? (
        <MiniEmpty
          icon={Users}
          title="No users found"
          body="Try a different search term or role filter."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
          <div className="hidden grid-cols-[1.6fr_0.7fr_0.8fr_auto] gap-3 border-b border-border/60 bg-muted/40 px-4 py-2.5 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase sm:grid">
            <span>User</span>
            <span>Role</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-border/60">
            {users.map((user) => (
              <li
                key={user.id}
                className="grid grid-cols-1 gap-3 px-4 py-3 sm:grid-cols-[1.6fr_0.7fr_0.8fr_auto] sm:items-center"
              >
                <div className="flex items-center gap-3">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[10.5px] font-semibold text-primary">
                      {initials(user.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold">{user.name}</p>
                    <p className="truncate text-[10.5px] text-muted-foreground">{user.email}</p>
                  </div>
                </div>

                <div>
                  <Badge variant="outline" className="capitalize">
                    {user.role}
                  </Badge>
                  {user.role === "vendor" && user.premium ? (
                    <Badge variant="gold" className="ml-1.5">
                      Premium
                    </Badge>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  {user.isBlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/12 px-2 py-1 font-semibold text-rose-700 ring-1 ring-rose-600/25 ring-inset dark:text-rose-300">
                      <Ban aria-hidden="true" className="size-3" />
                      Blocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-600/25 ring-inset dark:text-emerald-300">
                      <UserCheck aria-hidden="true" className="size-3" />
                      Active
                    </span>
                  )}
                </div>

                <div className="flex justify-start sm:justify-end">
                  {user.role === "admin" ? (
                    <span className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] text-muted-foreground">
                      <ShieldCheck aria-hidden="true" className="size-3.5" />
                      Protected
                    </span>
                  ) : (
                    <Button
                      variant={user.isBlocked ? "outline" : "destructive"}
                      size="sm"
                      onClick={() => setBlockTarget(user)}
                      className="h-8 rounded-full px-3 text-[11px]"
                    >
                      {user.isBlocked ? (
                        <UserCheck aria-hidden="true" className="size-3" />
                      ) : (
                        <Ban aria-hidden="true" className="size-3" />
                      )}
                      {user.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        title={blockTarget?.isBlocked ? "Unblock this user?" : "Block this user?"}
        description={
          blockTarget
            ? blockTarget.isBlocked
              ? `${blockTarget.name} will regain access to the platform.`
              : `${blockTarget.name} will be signed out and blocked from protected features until you unblock them.`
            : ""
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock" : "Block user"}
        destructive={!blockTarget?.isBlocked}
        onConfirm={async () => {
          if (blockTarget) await toggleBlock(blockTarget)
        }}
      />
    </div>
  )
}
