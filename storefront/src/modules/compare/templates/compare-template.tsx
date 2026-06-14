"use client"

import { useEffect, useState } from "react"
import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { getProductsByIds } from "@lib/data/products"
import {
  getCompare,
  removeFromCompare,
  clearCompare,
  COMPARE_EVENT,
} from "@lib/util/compare"

const ROWS: { label: string; value: (p: any) => string }[] = [
  {
    label: "Prix",
    value: (p) => getProductPrice({ product: p }).cheapestPrice?.calculated_price || "—",
  },
  { label: "Catégorie", value: (p) => p.categories?.[0]?.name || "—" },
  { label: "Collection", value: (p) => p.collection?.title || "—" },
  { label: "Matériau", value: (p) => p.material || "—" },
  { label: "Poids", value: (p) => (p.weight ? `${p.weight} g` : "—") },
  { label: "Variantes", value: (p) => String(p.variants?.length ?? 0) },
]

export default function CompareTemplate({
  countryCode,
}: {
  countryCode: string
}) {
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const ids = getCompare()
      const { products } = await getProductsByIds(ids, countryCode)
      const ordered = ids
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as HttpTypes.StoreProduct[]
      setProducts(ordered)
      setLoading(false)
    }
    load()
    window.addEventListener(COMPARE_EVENT, load)
    return () => window.removeEventListener(COMPARE_EVENT, load)
  }, [countryCode])

  if (loading) {
    return (
      <div className="content-container py-12" data-testid="compare-loading">
        Chargement du comparateur...
      </div>
    )
  }

  return (
    <div className="content-container py-12" data-testid="compare-container">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl-semi">Comparateur de produits</h1>
        {products.length > 0 && (
          <button
            onClick={() => clearCompare()}
            className="text-small-regular text-ui-fg-subtle hover:text-ui-fg-base"
            data-testid="compare-clear"
          >
            Tout retirer
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="py-12 text-center" data-testid="compare-empty">
          <p className="text-lg text-ui-fg-subtle">
            Aucun produit à comparer pour le moment.
          </p>
          <p className="mt-2 text-small-regular text-ui-fg-muted">
            Ajoutez des produits via le bouton « Comparer ».
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" data-testid="compare-table">
            <thead>
              <tr>
                <th className="text-left align-bottom p-3 w-40"></th>
                {products.map((p) => (
                  <th
                    key={p.id}
                    className="p-3 text-center align-bottom min-w-[180px]"
                    data-testid="compare-column"
                  >
                    <LocalizedClientLink href={`/products/${p.handle}`}>
                      <Thumbnail
                        thumbnail={p.thumbnail}
                        images={p.images}
                        size="square"
                      />
                      <span className="block mt-2 text-small-plus">
                        {p.title}
                      </span>
                    </LocalizedClientLink>
                    <button
                      onClick={() => removeFromCompare(p.id)}
                      className="mt-1 text-small-regular text-red-500 hover:underline"
                      data-testid="compare-remove"
                    >
                      Retirer
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-t border-ui-border-base">
                  <td className="p-3 text-small-plus text-ui-fg-base">
                    {row.label}
                  </td>
                  {products.map((p) => (
                    <td
                      key={p.id}
                      className="p-3 text-center text-ui-fg-subtle text-small-regular"
                    >
                      {row.value(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
