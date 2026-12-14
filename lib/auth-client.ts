import { createAuthClient } from "better-auth/react"

import { API_URL } from "@/lib/config"

export type SessionUser = {
  id: string
  name: string
  email: string
  emailVerified?: boolean
  image?: string | null
  role?: "customer" | "vendor" | "admin" | string
  isBlocked?: boolean
  premium?: boolean
  subscriptionPlan?: string
  businessName?: string
  phone?: string
  city?: string
  bio?: string
  createdAt?: string | Date
}

/**
 * Better Auth lives on the Express server. The client keeps session cookies in
 * sync using credentials: "include".
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
})

export const { signIn, signUp, signOut, useSession } = authClient
