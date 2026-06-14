import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"

const LOW_STOCK_THRESHOLD = 5

type StockIndicatorProps = {
  variant?: HttpTypes.StoreProductVariant
}

/**
 * Affiche l'état de stock de la variante sélectionnée :
 * - "En stock" (vert) : stock confortable ou inventaire non géré / backorder autorisé
 * - "Plus que X en stock" (orange) : stock bas (<= LOW_STOCK_THRESHOLD)
 * - "Rupture de stock" (rouge) : plus aucune unité disponible
 */
export default function StockIndicator({ variant }: StockIndicatorProps) {
  if (!variant) {
    return null
  }

  const managed = variant.manage_inventory
  const backorder = variant.allow_backorder
  const qty = variant.inventory_quantity ?? 0

  // Inventaire non géré ou backorder autorisé : toujours disponible
  const alwaysAvailable = !managed || backorder

  let label: string
  let tone: "ok" | "low" | "out"

  if (alwaysAvailable) {
    label = "En stock"
    tone = "ok"
  } else if (qty <= 0) {
    label = "Rupture de stock"
    tone = "out"
  } else if (qty <= LOW_STOCK_THRESHOLD) {
    label = `Plus que ${qty} en stock`
    tone = "low"
  } else {
    label = "En stock"
    tone = "ok"
  }

  return (
    <div
      className="flex items-center gap-x-2 text-small-regular"
      data-testid="product-stock-indicator"
      data-stock-tone={tone}
      data-stock-qty={qty}
    >
      <span
        className={clx("inline-block h-2 w-2 rounded-full", {
          "bg-green-500": tone === "ok",
          "bg-orange-500": tone === "low",
          "bg-red-500": tone === "out",
        })}
      />
      <span
        className={clx({
          "text-green-600": tone === "ok",
          "text-orange-600": tone === "low",
          "text-red-600": tone === "out",
        })}
      >
        {label}
      </span>
    </div>
  )
}
