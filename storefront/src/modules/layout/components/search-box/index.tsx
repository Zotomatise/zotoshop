"use client"

import { useParams, useRouter } from "next/navigation"
import { useState } from "react"
import { MagnifyingGlass } from "@medusajs/icons"

/**
 * Barre de recherche de la nav.
 * Soumet vers /{countryCode}/search?q=... — la validation "0 résultat"
 * et le rendu sont gérés côté page de recherche.
 */
export default function SearchBox() {
  const router = useRouter()
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "fr"
  const [value, setValue] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = value.trim()
    if (!q) return
    router.push(`/${countryCode}/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <form
      onSubmit={submit}
      className="hidden small:flex items-center gap-x-2 border border-ui-border-base rounded-full px-3 h-8 bg-ui-bg-subtle"
      data-testid="search-box"
      role="search"
    >
      <MagnifyingGlass className="text-ui-fg-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Rechercher un produit..."
        aria-label="Rechercher un produit"
        data-testid="search-input"
        className="bg-transparent outline-none text-small-regular w-40 placeholder:text-ui-fg-muted"
      />
    </form>
  )
}
