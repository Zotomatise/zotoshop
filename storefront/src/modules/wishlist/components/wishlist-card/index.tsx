"use client"

import { Text } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { removeFromWishlist } from "@lib/util/wishlist"

/**
 * Carte produit pour la wishlist (composant client : permet le bouton "retirer").
 */
export default function WishlistCard({
  product,
}: {
  product: HttpTypes.StoreProduct
}) {
  const { cheapestPrice } = getProductPrice({ product })

  return (
    <div data-testid="wishlist-item" data-product-id={product.id}>
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="group"
      >
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          size="square"
          fit="contain"
          alt={product.title ?? undefined}
        />
        <div className="flex flex-col gap-y-1 mt-3">
          <Text className="txt-compact-medium text-ui-fg-base line-clamp-2 min-h-[2.5rem] group-hover:underline">
            {product.title}
          </Text>
          <div className="flex items-baseline gap-x-2 txt-compact-large-plus">
            {cheapestPrice && (
              <Text
                className="text-zoto-cyan font-semibold"
                data-testid="price"
              >
                {cheapestPrice.calculated_price}
              </Text>
            )}
          </div>
        </div>
      </LocalizedClientLink>
      <button
        type="button"
        onClick={() => removeFromWishlist(product.id)}
        className="mt-2 text-small-regular text-red-500 hover:underline"
        data-testid="wishlist-remove"
      >
        Retirer des favoris
      </button>
    </div>
  )
}
