"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"

import { EmptyState } from "@/components/site/section"
import {
  ServiceCard,
  ServiceCardSkeleton,
} from "@/components/site/service-card"
import { Reveal } from "@/components/site/reveal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useApi } from "@/hooks/use-api"
import { CATEGORIES } from "@/lib/config"
import type { Service } from "@/lib/types"

const LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Cox's Bazar",
  "Rajshahi",
  "Khulna",
]

export function BrowseClient({ initialCategory = "" }: { initialCategory?: string }) {
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCategory as (typeof CATEGORIES)[number])
      ? initialCategory
      : ""
  )
  const [location, setLocation] = useState("")
  const [sort, setSort] = useState("newest")

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 320)
    return () => clearTimeout(timer)
  }, [search])

  const query = useMemo(() => {
    const params = new URLSearchParams()
    if (debouncedSearch) params.set("search", debouncedSearch)
    if (category) params.set("category", category)
    if (location) params.set("location", location)
    if (sort !== "newest") params.set("sort", sort)
    return params.toString()
  }, [debouncedSearch, category, location, sort])

  const { data, loading, error } = useApi<{ services: Service[]; total: number }>(
    `/api/services${query ? `?${query}` : ""}`,
    { deps: [query] }
  )

  const services = data?.services ?? []
  const hasFilters = Boolean(search || category || location || sort !== "newest")

  function clearFilters() {
    setSearch("")
    setCategory("")
    setLocation("")
    setSort("newest")
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <Reveal>
        <div className="max-w-2xl">
          <span className="mb-3 block h-px w-12 bg-gold" aria-hidden="true" />
          <h1 className="text-balance text-4xl leading-[1.05] font-medium sm:text-[50px]">
            Find your wedding team
          </h1>
          <p className="mt-3 text-pretty text-[14.5px] leading-relaxed text-muted-foreground">
            Browse approved services from independent vendors. Search by name,
            narrow by category and city, then open a listing to request your date.
          </p>
        </div>
      </Reveal>

      <div className="mt-8 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search photographers, venues, florists…"
            aria-label="Search services by name"
            className="h-12 rounded-xl border-border bg-background pr-12 pl-11 text-[14.5px]"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <Select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
            className="h-10 bg-background"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <Select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            aria-label="Filter by location"
            className="h-10 bg-background"
          >
            <option value="">All locations</option>
            {LOCATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort services"
            className="h-10 bg-background"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </Select>

          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="h-10 rounded-lg px-3"
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            Clear
          </Button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-[13px] text-muted-foreground" aria-live="polite">
          {loading
            ? "Searching the directory…"
            : `${services.length} ${services.length === 1 ? "service" : "services"}${
                hasFilters ? " match your filters" : " available"
              }`}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[12.5px] font-medium text-primary hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="mt-4">
          <EmptyState
            title="We could not load the directory"
            description={error}
            action={
              <Button onClick={() => window.location.reload()}>Try again</Button>
            }
          />
        </div>
      ) : services.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Search}
            title="No services match yet"
            description="Try a different category or city, or clear the search to see the full directory."
            action={<Button onClick={clearFilters}>Clear filters</Button>}
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  )
}
