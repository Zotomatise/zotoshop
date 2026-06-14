import { Metadata } from "next"
import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchResults from "@modules/search/templates/search-results"

export const metadata: Metadata = {
  title: "Recherche",
  description: "Recherchez un produit sur ZotoShop.",
}

type Params = {
  searchParams: Promise<{ q?: string }>
  params: Promise<{ countryCode: string }>
}

export default async function SearchPage(props: Params) {
  const { countryCode } = await props.params
  const { q = "" } = await props.searchParams

  return (
    <div className="content-container py-6" data-testid="search-container">
      <Suspense fallback={<SkeletonProductGrid />}>
        <SearchResults query={q} countryCode={countryCode} />
      </Suspense>
    </div>
  )
}
