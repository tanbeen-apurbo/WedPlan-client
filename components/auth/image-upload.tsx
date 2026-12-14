"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { ImagePlus, Loader2, X } from "lucide-react"
import { toast } from "sonner"

import { uploadImage } from "@/lib/api"
import { cn } from "@/lib/utils"

export function ImageUpload({
  value,
  onChange,
  label = "Profile photo",
  hint = "Optional. JPG, PNG or WebP up to 5MB.",
  className,
}: {
  value: string
  onChange: (url: string) => void
  label?: string
  hint?: string
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB.")
      return
    }

    setUploading(true)
    try {
      const result = await uploadImage(file)
      onChange(result.url)
      toast.success("Image uploaded.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.")
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
        {value ? (
          <Image src={value} alt="Profile preview" fill sizes="64px" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImagePlus aria-hidden="true" className="size-5" />
          </span>
        )}
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          </span>
        ) : null}
      </div>

      <div className="min-w-0">
        <p className="text-[12.5px] font-medium">{label}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-8 items-center rounded-full border border-border px-3 text-[11.5px] font-semibold transition-colors hover:bg-muted disabled:opacity-50"
          >
            {uploading ? "Uploading…" : value ? "Change photo" : "Upload photo"}
          </button>
          {value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={uploading}
              className="inline-flex h-8 items-center gap-1 rounded-full px-2 text-[11.5px] font-medium text-muted-foreground hover:text-destructive disabled:opacity-50"
            >
              <X aria-hidden="true" className="size-3.5" />
              Remove
            </button>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
    </div>
  )
}
