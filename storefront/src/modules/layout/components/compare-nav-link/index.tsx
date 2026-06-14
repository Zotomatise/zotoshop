"use client"

import { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getCompare, COMPARE_EVENT } from "@lib/util/compare"

export default function CompareNavLink() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const sync = () => setCount(getCompare().length)
    sync()
    window.addEventListener(COMPARE_EVENT, sync)
    return () => window.removeEventListener(COMPARE_EVENT, sync)
  }, [])

  if (count === 0) return null

  return (
    <LocalizedClientLink
      className="hover:text-ui-fg-base"
      href="/compare"
      data-testid="nav-compare-link"
    >
      Comparateur ({count})
    </LocalizedClientLink>
  )
}
