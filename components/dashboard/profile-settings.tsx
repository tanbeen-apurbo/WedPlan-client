"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import { BadgeCheck, Loader2, Save, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { ImageUpload } from "@/components/auth/image-upload"
import { DashboardHeading } from "@/components/dashboard/ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { AUTH_ROLE_LABELS, normalizeAuthRole } from "@/lib/auth-roles"
import { formatDate } from "@/lib/config"

export function ProfileSettings() {
  const { data: session, isPending, refetch } = useSession()
  const user = session?.user as SessionUser | undefined

  if (isPending || !user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    )
  }

  // Keyed by user id so the form re-initialises if the account changes,
  // without copying props into state inside an effect.
  return <ProfileForm key={user.id} user={user} onSaved={() => refetch()} />
}

function ProfileForm({
  user,
  onSaved,
}: {
  user: SessionUser
  onSaved: () => Promise<unknown>
}) {
  const [name, setName] = useState(user.name ?? "")
  const [image, setImage] = useState(user.image ?? "")
  const [phone, setPhone] = useState(user.phone ?? "")
  const [city, setCity] = useState(user.city ?? "")
  const [bio, setBio] = useState(user.bio ?? "")
  const [businessName, setBusinessName] = useState(user.businessName ?? "")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  const role = normalizeAuthRole(user.role)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError("")

    if (name.trim().length < 2) {
      setError("Your name needs at least 2 characters.")
      return
    }

    setPending(true)
    try {
      await api("/api/users/me", {
        method: "PATCH",
        body: {
          name: name.trim(),
          image,
          phone: phone.trim(),
          city: city.trim(),
          bio: bio.trim(),
          ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
        },
      })
      await onSaved()
      toast.success("Profile updated.")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update your profile."
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-6">
      <DashboardHeading
        title="Profile settings"
        description="Keep your details current. Your name and photo appear on requests, listings and the navbar."
      />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
        >
          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2 text-[12px] text-destructive"
            >
              {error}
            </p>
          ) : null}

          <ImageUpload
            value={image}
            onChange={setImage}
            label="Profile photo"
            hint="Uploaded to ImgBB and shown across WedPlan."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-name" className="text-[12px]">
                Full name
              </Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="profile-email" className="text-[12px]">
                Email
              </Label>
              <Input
                id="profile-email"
                value={user.email}
                readOnly
                disabled
                className="mt-1.5 h-10"
              />
            </div>
          </div>

          {role === "vendor" ? (
            <div>
              <Label htmlFor="profile-business" className="text-[12px]">
                Business name
              </Label>
              <Input
                id="profile-business"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Lumière Wedding Studio"
                className="mt-1.5 h-10"
              />
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-phone" className="text-[12px]">
                Phone
              </Label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+880 1700 000 000"
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="profile-city" className="text-[12px]">
                City
              </Label>
              <Input
                id="profile-city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Dhaka"
                className="mt-1.5 h-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="profile-bio" className="text-[12px]">
              About you <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder={
                role === "vendor"
                  ? "A short introduction to your studio and style…"
                  : "A short note about the wedding you are planning…"
              }
              className="mt-1.5 min-h-24"
            />
          </div>

          <div className="flex justify-end border-t border-border/60 pt-4">
            <Button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="h-10 rounded-full px-5 text-[12.5px] font-semibold"
            >
              {pending ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Save aria-hidden="true" className="size-4" />
              )}
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>

        <aside className="space-y-3">
          <div className="rounded-2xl border border-border/70 bg-card p-5">
            <div className="flex items-center gap-3">
              {user.image ? (
                <Image
                  src={user.image}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-sm font-semibold text-primary">
                  {(user.name || "W").slice(0, 2).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{user.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 text-[11.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Account type</dt>
                <dd>
                  <Badge variant="outline" className="capitalize">
                    <BadgeCheck aria-hidden="true" className="size-3" />
                    {AUTH_ROLE_LABELS[role]}
                  </Badge>
                </dd>
              </div>
              {role === "vendor" ? (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd>
                    {user.premium ? (
                      <Badge variant="gold">
                        <Sparkles aria-hidden="true" className="size-3" />
                        Premium
                      </Badge>
                    ) : (
                      <Badge variant="muted">Free</Badge>
                    )}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-medium">{formatDate(user.createdAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
            <p className="flex items-center gap-2 text-[12px] font-semibold">
              <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
              Locked for your safety
            </p>
            <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
              <ShieldAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              Your role and subscription can never be changed from this form. Premium
              is activated only after Stripe verification.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
