import type { Metadata } from "next"

import { BrowseClient } from "@/components/services/browse-client"

export const metadata: Metadata = {
  title: "Browse wedding services",
  description:
    "Search approved wedding photographers, venues, florists, caterers, stylists and designers by name, category, location and price.",
}

type PageProps = {
  searchParams: Promise<{ category?: string }>
}

export default async function BrowseServicesPage({ searchParams }: PageProps) {
  const { category } = await searchParams

  return (
    <main>
      <BrowseClient initialCategory={category ?? ""} />
    </main>
  )
}
