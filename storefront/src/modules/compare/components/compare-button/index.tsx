"use client"

import { useEffect, useState } from "react"
import { clx } from "@medusajs/ui"
import {
  isInCompare,
  toggleCompare,
  COMPARE_EVENT,
} from "@lib/util/compare"

/**
 * Bouton "Comparer" (toggle). Affiche un message si la limite est atteinte.
 */
export default function CompareButton({ productId }: { productId: string }) {
  const [active, setActive] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const sync = () => setActive(isInCompare(productId))
    sync()
    window.addEventListener(COMPARE_EVENT, sync)
    return () => window.removeEventListener(COMPARE_EVENT, sync)
  }, [productId])

  const onClick = () => {
    setError(null)
    const res = toggleCompare(productId)
    if (res.error) {
      setError(res.error)
      return
    }
    setActive(res.active)
  }

  return (
    <div className="flex flex-col gap-y-1">
      <button
        type="button"
        onClick={onClick}
        className={clx(
          "flex items-center gap-x-2 text-small-regular transition-colors",
          active ? "text-zoto-cyan" : "text-ui-fg-subtle hover:text-ui-fg-base"
        )}
        aria-pressed={active}
        data-testid="compare-button"
        data-active={active}
      >
        <span className="text-base leading-none">⇄</span>
        {active ? "Retirer du comparateur" : "Comparer"}
      </button>
      {error && (
        <p className="text-red-600 text-small-regular" data-testid="compare-error">
          {error}
        </p>
      )}
    </div>
  )
}
