"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * True only after hydration. Avoids the `useEffect(() => setMounted(true))`
 * pattern (and its cascading render) while staying hydration-safe.
 */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
