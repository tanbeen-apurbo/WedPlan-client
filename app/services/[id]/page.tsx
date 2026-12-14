"use client"

import { use, useEffect, useMemo, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react"
import { toast } from "sonner"

import { PageLoader } from "@/components/site/section"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useApi } from "@/hooks/use-api"
import { api, ApiError } from "@/lib/api"
import { useSession, type SessionUser } from "@/lib/auth-client"
import { FALLBACK_IMAGE, formatMoney } from "@/lib/config"
import type { Service } from "@/lib/types"

type PageProps = { params: Promise<{ id: string }> }

export default function ServiceDetailsPage({ params }: PageProps) {
  // Next.js 16: `params` is a promise. Resolve it once — never nest use().
  const { id } = use(params)
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user as SessionUser | undefined

  const { data, loading, error } = useApi<{ service: Service }>(
    id ? `/api/services/${id}` : null
  )
  const service = data?.service

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(`/services/${id}`)}`)
    }
  }, [id, isPending, router, user])

  if (isPending || (user && loading)) {
    return (
      <main className="container-page">
        <PageLoader label="Opening this service" />
      </main>
    )
  }

  if (!user) {
    return (
      <main className="container-page">
        <PageLoader label="Taking you to sign in" />
      </main>
    )
  }

  if (error) {
    return (
      <main className="container-page py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
          <Store aria-hidden="true" className="mx-auto size-8 text-muted-foreground" />
          <h1 className="mt-4 font-display text-2xl">Service unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Link
            href="/services"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to services
          </Link>
        </div>
      </main>
    )
  }

  if (!service) return null

  return (
    <main className="container-page py-8 sm:py-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        All services
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.45fr_0.85fr] lg:gap-10">
        <ServiceGallery
          images={service.images?.length ? service.images : [FALLBACK_IMAGE]}
          name={service.serviceName}
          category={service.category}
        />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin aria-hidden="true" className="size-3.5 text-gold" />
                {service.location}
              </span>
              <span aria-hidden="true">·</span>
              <span>{service.category}</span>
            </div>

            <h1 className="mt-2 font-display text-[30px] leading-[1.1] font-medium sm:text-[34px]">
              {service.serviceName}
            </h1>

            <p className="mt-3 font-display text-[30px] leading-none text-primary">
              {formatMoney(service.price)}
              <span className="ml-1.5 font-sans text-[12px] font-medium text-muted-foreground">
                starting
              </span>
            </p>

            <div className="mt-5 flex items-center gap-3 rounded-xl border border-border/70 bg-background px-3.5 py-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Store aria-hidden="true" className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">
                  {service.businessName || service.vendorName}
                </p>
                <p className="text-[11.5px] text-muted-foreground">Verified WedPlan vendor</p>
              </div>
              <Badge variant="gold" className="ml-auto shrink-0">
                <ShieldCheck aria-hidden="true" className="size-3" />
                Reviewed
              </Badge>
            </div>

            {user.role === "customer" ? (
              <BookingForm service={service} />
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-border bg-background px-4 py-4 text-[12.5px] leading-relaxed text-muted-foreground">
                {user.role === "vendor"
                  ? "You are signed in as a vendor. Vendors cannot book services — switch to a couple account to send a request."
                  : "Admin accounts cannot submit customer booking requests."}
              </div>
            )}
          </div>

          <p className="mt-4 flex items-start gap-2 px-1 text-[11.5px] leading-relaxed text-muted-foreground">
            <Sparkles aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold" />
            Sending a request is free. Your contact details are only shared with
            this vendor once you submit.
          </p>
        </div>
      </div>

      <section className="mt-10 grid gap-8 border-t border-border/60 pt-8 lg:grid-cols-[1.45fr_0.85fr] lg:gap-10">
        <div>
          <h2 className="font-display text-2xl">About this service</h2>
          <p className="mt-3 whitespace-pre-line text-pretty text-[14.5px] leading-[1.8] text-muted-foreground">
            {service.description}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Detail icon={CalendarDays} label="Best booked" value="3–9 months ahead" />
            <Detail icon={MessageSquare} label="Vendor reply" value="Usually within 1 day" />
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <h2 className="font-display text-lg">What happens next</h2>
          <ol className="mt-3 space-y-3">
            {[
              "Your request goes straight to the vendor's dashboard.",
              "They accept or decline — you will see the status in My bookings.",
              "Once accepted, you arrange the details directly with them.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  )
}

function ServiceGallery({
  images,
  name,
  category,
}: {
  images: string[]
  name: string
  category: string
}) {
  const [active, setActive] = useState(0)
  const safeImages = useMemo(() => images.filter(Boolean).slice(0, 6), [images])
  const current = safeImages[active] ?? safeImages[0] ?? FALLBACK_IMAGE

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-border/60 bg-muted">
        <Image
          key={current}
          src={current}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
        />
        <span className="absolute top-4 left-4 rounded-full bg-background/90 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
          {category}
        </span>
      </div>

      {safeImages.length > 1 ? (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={index === active}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                index === active
                  ? "border-primary"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-card p-4">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div>
        <p className="text-[11.5px] text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-[13px] font-semibold">{value}</p>
      </div>
    </div>
  )
}

function BookingForm({ service }: { service: Service }) {
  const router = useRouter()
  const [eventDate, setEventDate] = useState("")
  const [eventLocation, setEventLocation] = useState(service.location ?? "")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  const today = new Date().toISOString().split("T")[0]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    if (!eventDate || !eventLocation.trim()) {
      toast.error("Add your event date and location.")
      return
    }

    setPending(true)
    try {
      await api("/api/bookings", {
        method: "POST",
        body: {
          serviceId: service._id,
          eventDate,
          eventLocation: eventLocation.trim(),
          message: message.trim(),
        },
      })
      toast.success("Booking request sent. Track it in My bookings.")
      setDone(true)
      setEventDate("")
      setMessage("")
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(
          `/sign-in?redirect=${encodeURIComponent(`/services/${service._id}`)}`
        )
        return
      }
      toast.error(
        error instanceof Error ? error.message : "Could not send this request."
      )
    } finally {
      setPending(false)
    }
  }

  if (done) {
    return (
      <div className="mt-5 rounded-xl border border-emerald-600/25 bg-emerald-500/10 p-4">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          Request sent to the vendor
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
          You can follow the status from your customer dashboard.
        </p>
        <div className="mt-3 flex gap-2">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground"
          >
            View my bookings
          </Link>
          <button
            type="button"
            onClick={() => setDone(false)}
            className="inline-flex h-9 items-center rounded-full border border-border px-4 text-[12px] font-semibold"
          >
            Book another date
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
      <div>
        <Label htmlFor="event-date" className="text-[12px]">
          Event date
        </Label>
        <Input
          id="event-date"
          type="date"
          min={today}
          value={eventDate}
          onChange={(event) => setEventDate(event.target.value)}
          required
          className="mt-1.5 h-10"
        />
      </div>
      <div>
        <Label htmlFor="event-location" className="text-[12px]">
          Event location
        </Label>
        <Input
          id="event-location"
          value={eventLocation}
          onChange={(event) => setEventLocation(event.target.value)}
          placeholder="Venue name or city"
          required
          className="mt-1.5 h-10"
        />
      </div>
      <div>
        <Label htmlFor="event-message" className="text-[12px]">
          A note for the vendor <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="event-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Guest count, style, timings — anything that helps them reply."
          className="mt-1.5 min-h-20"
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="h-11 w-full rounded-xl text-[13.5px] font-semibold"
      >
        {pending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
        {pending ? "Sending request…" : "Send booking request"}
      </Button>
      <p className="text-center text-[10.5px] text-muted-foreground">
        No payment now. The vendor confirms availability first.
      </p>
    </form>
  )
}
