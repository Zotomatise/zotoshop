"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getWishlist, WISHLIST_EVENT } from "@lib/util/wishlist"

export default function WishlistNavLink() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const sync = () => setCount(getWishlist().length)
    sync()
    window.addEventListener(WISHLIST_EVENT, sync)
    return () => window.removeEventListener(WISHLIST_EVENT, sync)
  }, [])

  return (
    <LocalizedClientLink
      className="hover:text-ui-fg-base"
      href="/wishlist"
      data-testid="nav-wishlist-link"
    >
      Favoris{count > 0 ? ` (${count})` : ""}
    </LocalizedClientLink>
  )
}
