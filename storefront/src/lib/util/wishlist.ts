/**
 * Wishlist (favoris) persistée côté client dans localStorage.
 * Émet un événement "wishlist:change" pour synchroniser nav / boutons.
 */
const KEY = "zotoshop_wishlist"
export const WISHLIST_EVENT = "wishlist:change"

export function getWishlist(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function save(ids: string[]) {
  window.localStorage.setItem(KEY, JSON.stringify(ids))
  window.dispatchEvent(new CustomEvent(WISHLIST_EVENT))
}

export function isInWishlist(id: string): boolean {
  return getWishlist().includes(id)
}

export function toggleWishlist(id: string): boolean {
  const ids = getWishlist()
  const exists = ids.includes(id)
  const next = exists ? ids.filter((x) => x !== id) : [...ids, id]
  save(next)
  return !exists
}

export function removeFromWishlist(id: string) {
  save(getWishlist().filter((x) => x !== id))
}
