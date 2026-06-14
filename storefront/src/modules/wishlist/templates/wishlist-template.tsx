"use client"

import { useEffect, useState } from "react"
import { HttpTypes } from "@medusajs/types"
import WishlistCard from "@modules/wishlist/components/wishlist-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getProductsByIds } from "@lib/data/products"
import { getWishlist, WISHLIST_EVENT } from "@lib/util/wishlist"

export default function WishlistTemplate({
  countryCode,
}: {
  countryCode: string
}) {
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([])
  const [region, setRegion] = useState<HttpTypes.StoreRegion | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const ids = getWishlist()
      const { products, region } = await getProductsByIds(ids, countryCode)
      // Conserve l'ordre d'ajout de la wishlist
      const ordered = ids
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as HttpTypes.StoreProduct[]
      setProducts(ordered)
      setRegion(region)
      setLoading(false)
    }
    load()
    window.addEventListener(WISHLIST_EVENT, load)
    return () => window.removeEventListener(WISHLIST_EVENT, load)
  }, [countryCode])

  if (loading) {
    return (
      <div className="content-container py-12" data-testid="wishlist-loading">
        Chargement de vos favoris...
      </div>
    )
  }

  return (
    <div className="content-container py-12" data-testid="wishlist-container">
      <h1 className="text-2xl-semi mb-8">Mes favoris</h1>

      {products.length === 0 ? (
        <div className="py-12 text-center" data-testid="wishlist-empty">
          <p className="text-lg text-ui-fg-subtle">
            Votre liste de favoris est vide.
          </p>
          <p className="mt-2 text-small-regular text-ui-fg-muted">
            Cliquez sur le coeur d&apos;un produit pour l&apos;ajouter ici.
          </p>
          <LocalizedClientLink
            href="/store"
            className="inline-block mt-4 text-zoto-cyan hover:underline"
            data-testid="wishlist-browse-link"
          >
            Parcourir la boutique
          </LocalizedClientLink>
        </div>
      ) : (
        <ul
          className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
          data-testid="wishlist-list"
        >
          {products.map((p) => (
            <li key={p.id}>
              <WishlistCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
