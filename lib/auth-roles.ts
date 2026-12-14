export const AUTH_ROLES = ["customer", "vendor", "admin"] as const

export type AuthRole = (typeof AUTH_ROLES)[number]

export const DEFAULT_AUTH_ROLE: AuthRole = "customer"

export const AUTH_ROLE_LABELS: Record<AuthRole, string> = {
  customer: "Couple",
  vendor: "Vendor",
  admin: "Admin",
}

export const AUTH_ROLE_DESCRIPTIONS: Record<AuthRole, string> = {
  customer: "Discover wedding services and book the people who make the day yours.",
  vendor: "List your services, manage requests, and grow your wedding business.",
  admin: "Review vendors, services, and platform transactions.",
}

export function isAuthRole(value: unknown): value is AuthRole {
  return (
    typeof value === "string" && (AUTH_ROLES as readonly string[]).includes(value)
  )
}

export function normalizeAuthRole(value: unknown): AuthRole {
  return isAuthRole(value) ? value : DEFAULT_AUTH_ROLE
}

export function roleHomePath(value: unknown): string {
  return `/dashboard/${normalizeAuthRole(value)}`
}

export function getSafeInternalRedirect(value: unknown): string | undefined {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f]/.test(value)
  ) {
    return undefined
  }
  return value
}
