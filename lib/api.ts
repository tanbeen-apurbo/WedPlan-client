import { API_URL } from "@/lib/config"

export class ApiError extends Error {
  status: number
  data: Record<string, unknown>

  constructor(
    message: string,
    status: number,
    data: Record<string, unknown> = {}
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown
  token?: string | null
}

/**
 * Thin wrapper around the Express API. Always sends cookies so the Better Auth
 * session is shared with the backend.
 */
export async function api<T = Record<string, unknown>>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const { body, token, headers, ...rest } = options

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string>),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })

  const contentType = response.headers.get("content-type") ?? ""
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : {}

  if (!response.ok) {
    const message =
      (payload as { error?: string }).error ||
      (payload as { message?: string }).message ||
      `Request failed (${response.status}).`
    throw new ApiError(message, response.status, payload)
  }

  return payload as T
}

/** Uploads an image to the Express backend, which forwards it to ImgBB. */
export async function uploadImage(file: File) {
  const form = new FormData()
  form.append("image", file)

  const response = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: form,
    credentials: "include",
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(
      payload.error || "Image upload failed.",
      response.status,
      payload
    )
  }
  return payload as { url: string; displayUrl?: string; thumb?: string }
}
