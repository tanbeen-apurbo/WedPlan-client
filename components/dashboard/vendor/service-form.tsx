"use client"

import { useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ImagePlus, Loader2, Sparkles, Trash2, UploadCloud } from "lucide-react"
import { toast } from "sonner"

import { DashboardHeading, StatusBadge } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useApi } from "@/hooks/use-api"
import { api, ApiError, uploadImage } from "@/lib/api"
import { CATEGORIES } from "@/lib/config"
import type { Service } from "@/lib/types"

export function ServiceForm({
  mode,
  serviceId,
}: {
  mode: "create" | "edit"
  serviceId?: string
}) {
  const { data, loading, error } = useApi<{ service: Service }>(
    mode === "edit" && serviceId ? `/api/services/${serviceId}` : null
  )

  if (mode === "edit") {
    if (loading) {
      return (
        <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          Loading service…
        </div>
      )
    }

    if (error || !data?.service) {
      return (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <p className="font-display text-xl">We could not open this service</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {error ?? "It may have been removed."}
          </p>
          <Link
            href="/dashboard/vendor/services"
            className="mt-4 inline-flex h-9 items-center rounded-full bg-primary px-4 text-[12px] font-semibold text-primary-foreground"
          >
            Back to my services
          </Link>
        </div>
      )
    }
  }

  const service = mode === "edit" ? data?.service : undefined

  // Keyed so the form re-initialises from the fetched service once, without
  // copying server data into state inside an effect.
  return (
    <ServiceFormBody
      key={service?._id ?? "new"}
      mode={mode}
      serviceId={serviceId}
      service={service}
    />
  )
}

function ServiceFormBody({
  mode,
  serviceId,
  service,
}: {
  mode: "create" | "edit"
  serviceId?: string
  service?: Service
}) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [serviceName, setServiceName] = useState(service?.serviceName ?? "")
  const [category, setCategory] = useState<string>(service?.category ?? CATEGORIES[0])
  const [description, setDescription] = useState(service?.description ?? "")
  const [price, setPrice] = useState(service ? String(service.price) : "")
  const [location, setLocation] = useState(service?.location ?? "")
  const [images, setImages] = useState<string[]>(service?.images ?? [])
  const [uploading, setUploading] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return

    if (images.length + files.length > 6) {
      toast.error("Add up to 6 photos per service.")
      return
    }

    setUploading(true)
    try {
      const uploaded: string[] = []
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not an image.`)
          continue
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is larger than 5MB.`)
          continue
        }
        const result = await uploadImage(file)
        uploaded.push(result.url)
      }
      if (uploaded.length > 0) {
        setImages((current) => [...current, ...uploaded].slice(0, 6))
        toast.success(`${uploaded.length} photo${uploaded.length === 1 ? "" : "s"} uploaded.`)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError("")

    if (!serviceName.trim() || !description.trim() || !location.trim()) {
      setError("Add a service name, description and location.")
      return
    }
    if (!price || Number(price) < 0) {
      setError("Enter a valid starting price.")
      return
    }
    if (images.length === 0) {
      setError("Add at least one photo of this service.")
      return
    }

    setPending(true)
    try {
      const payload = {
        serviceName: serviceName.trim(),
        category,
        description: description.trim(),
        price: Number(price),
        location: location.trim(),
        images,
      }

      if (mode === "create") {
        await api("/api/services", { method: "POST", body: payload })
        toast.success("Service submitted for review.")
      } else {
        await api(`/api/services/${serviceId}`, { method: "PATCH", body: payload })
        toast.success("Service updated.")
      }
      router.push("/dashboard/vendor/services")
      router.refresh()
    } catch (err) {
      if (err instanceof ApiError && err.data?.upgradeRequired) {
        toast.error(
          "Free plan limit reached. Upgrade to Premium for unlimited services."
        )
        router.push("/dashboard/vendor/subscription")
        return
      }
      const message = err instanceof Error ? err.message : "Could not save this service."
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/vendor/services"
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        My services
      </Link>

      <DashboardHeading
        title={mode === "create" ? "Add a wedding service" : "Edit service"}
        description="Clear photos and a specific description help couples know exactly what they are booking."
        action={
          mode === "edit" && service ? <StatusBadge status={service.status} /> : null
        }
      />

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
        <div className="space-y-4 rounded-2xl border border-border/70 bg-card p-5">
          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/8 px-3 py-2 text-[12px] text-destructive"
            >
              {error}
            </p>
          ) : null}

          <div>
            <Label htmlFor="service-name" className="text-[12px]">
              Service name
            </Label>
            <Input
              id="service-name"
              value={serviceName}
              onChange={(event) => setServiceName(event.target.value)}
              placeholder="Golden hour wedding photography"
              required
              className="mt-1.5 h-10"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="service-category" className="text-[12px]">
                Category
              </Label>
              <div className="mt-1.5">
                <Select
                  id="service-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="h-10"
                >
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="service-price" className="text-[12px]">
                Starting price (USD)
              </Label>
              <Input
                id="service-price"
                type="number"
                min={0}
                step={1}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="1500"
                required
                className="mt-1.5 h-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="service-location" className="text-[12px]">
              Location
            </Label>
            <Input
              id="service-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Dhaka"
              required
              className="mt-1.5 h-10"
            />
          </div>

          <div>
            <Label htmlFor="service-description" className="text-[12px]">
              Description
            </Label>
            <Textarea
              id="service-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is included, how long it takes, what makes it yours…"
              required
              className="mt-1.5 min-h-32"
            />
            <p className="mt-1 text-[10.5px] text-muted-foreground">
              {description.length}/2000 characters
            </p>
          </div>

          <div>
            <p className="text-[12px] font-semibold">Photos</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Up to 6 photos. The first one becomes the cover image.
            </p>

            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                >
                  <Image
                    src={image}
                    alt={`Service photo ${index + 1}`}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                  {index === 0 ? (
                    <span className="absolute top-1 left-1 rounded bg-background/90 px-1.5 py-0.5 text-[8.5px] font-semibold">
                      Cover
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() =>
                      setImages((current) => current.filter((_, i) => i !== index))
                    }
                    aria-label="Remove photo"
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-background/90 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}

              {images.length < 6 ? (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                  ) : (
                    <ImagePlus aria-hidden="true" className="size-5" />
                  )}
                  <span className="text-[10px] font-medium">
                    {uploading ? "Uploading…" : "Add photo"}
                  </span>
                </button>
              ) : null}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) => void handleFiles(event.target.files)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
            <Link
              href="/dashboard/vendor/services"
              className="inline-flex h-10 items-center rounded-full border border-border px-4 text-[12px] font-semibold hover:bg-muted"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              disabled={pending || uploading}
              aria-busy={pending}
              className="h-10 rounded-full px-5 text-[12.5px] font-semibold"
            >
              {pending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
              {pending
                ? "Saving…"
                : mode === "create"
                  ? "Submit for review"
                  : "Save changes"}
            </Button>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="rounded-2xl border border-border/70 bg-card p-4">
            <h3 className="flex items-center gap-1.5 font-display text-[16px] font-medium">
              <UploadCloud aria-hidden="true" className="size-4 text-gold" />
              Publishing notes
            </h3>
            <ul className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-muted-foreground">
              <li>New services start as Pending until an admin approves them.</li>
              <li>Approved services must also be Active to appear publicly.</li>
              <li>Editing a rejected service sends it back for review.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary/[0.06] p-4">
            <h3 className="flex items-center gap-1.5 font-display text-[16px] font-medium">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
              Free plan
            </h3>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
              The Free plan includes 3 active services. Premium vendors publish
              without a limit and receive a Premium badge.
            </p>
            <Link
              href="/dashboard/vendor/subscription"
              className="mt-3 inline-flex text-[11.5px] font-semibold text-primary hover:underline"
            >
              Compare plans
            </Link>
          </div>
        </aside>
      </form>
    </div>
  )
}
