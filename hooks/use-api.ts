"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { api } from "@/lib/api"

type UseApiOptions = {
  /** Skip the request entirely (e.g. waiting for a required id). */
  enabled?: boolean
  /** Re-run whenever this value changes. */
  deps?: unknown[]
}

export function useApi<T>(
  path: string | null,
  { enabled = true, deps = [] }: UseApiOptions = {}
) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(enabled && path))
  const requestId = useRef(0)

  const load = useCallback(async () => {
    if (!path || !enabled) return
    const id = ++requestId.current
    setLoading(true)
    setError(null)
    try {
      const result = await api<T>(path)
      if (id === requestId.current) setData(result)
    } catch (err) {
      if (id === requestId.current) {
        setError(err instanceof Error ? err.message : "Request failed.")
      }
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [path, enabled])

  useEffect(() => {
    // Data fetches legitimately set loading/error before awaiting the request;
    // the "verifying" state is intentional and guarded by requestId.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, enabled, ...deps])

  return { data, error, loading, refetch: load, setData }
}
