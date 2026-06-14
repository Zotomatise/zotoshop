/**
 * Comparateur de produits (localStorage). Limité à MAX_COMPARE produits.
 * Émet "compare:change" pour synchroniser nav / boutons.
 */
const KEY = "zotoshop_compare"
export const COMPARE_EVENT = "compare:change"
export const MAX_COMPARE = 4

export function getCompare(): string[] {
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
  window.dispatchEvent(new CustomEvent(COMPARE_EVENT))
}

export function isInCompare(id: string): boolean {
  return getCompare().includes(id)
}

/**
 * Ajoute/retire un produit. Retourne le statut pour gérer le message d'erreur
 * "limite atteinte".
 */
export function toggleCompare(
  id: string
): { active: boolean; error?: string } {
  const ids = getCompare()
  if (ids.includes(id)) {
    save(ids.filter((x) => x !== id))
    return { active: false }
  }
  if (ids.length >= MAX_COMPARE) {
    return {
      active: false,
      error: `Vous ne pouvez comparer que ${MAX_COMPARE} produits à la fois.`,
    }
  }
  save([...ids, id])
  return { active: true }
}

export function removeFromCompare(id: string) {
  save(getCompare().filter((x) => x !== id))
}

export function clearCompare() {
  save([])
}
