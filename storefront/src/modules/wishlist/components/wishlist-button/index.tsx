"use client"

import { useEffect, useState } from "react"
import { Heart } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import {
  isInWishlist,
  toggleWishlist,
  WISHLIST_EVENT,
} from "@lib/util/wishlist"

/**
 * Bouton coeur pour ajouter/retirer un produit des favoris (localStorage).
 */
export default function WishlistButton({
  productId,
  withLabel = false,
}: {
  productId: string
  withLabel?: boolean
}) {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const sync = () => setActive(isInWishlist(productId))
    sync()
    window.addEventListener(WISHLIST_EVENT, sync)
    return () => window.removeEventListener(WISHLIST_EVENT, sync)
  }, [productId])

  return (
    <button
      type="button"
      onClick={() => setActive(toggleWishlist(productId))}
      className={clx(
        "flex items-center gap-x-2 text-small-regular transition-colors",
        active ? "text-red-500" : "text-ui-fg-subtle hover:text-ui-fg-base"
      )}
      aria-pressed={active}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      data-testid="wishlist-button"
      data-active={active}
    >
      <Heart className={clx(active && "fill-red-500")} />
      {withLabel && (active ? "Dans vos favoris" : "Ajouter aux favoris")}
    </button>
  )
}
