import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import ProductPreview from "@modules/products/components/product-preview"

const SEARCH_LIMIT = 24

/**
 * Résultats de recherche produit.
 * - q vide -> message d'invitation (data-testid="search-empty-query")
 * - 0 résultat -> message "aucun résultat" (data-testid="search-no-results")
 * - sinon -> grille de produits (data-testid="search-results-list")
 */
export default async function SearchResults({
  query,
  countryCode,
}: {
  query: string
  countryCode: string
}) {
  const region = await getRegion(countryCode)
  if (!region) {
    return null
  }

  const q = query.trim()

  if (!q) {
    return (
      <p
        className="text-ui-fg-subtle"
        data-testid="search-empty-query"
      >
        Saisissez un terme pour rechercher un produit.
      </p>
    )
  }

  const {
    response: { products, count },
  } = await listProducts({
    queryParams: { q, limit: SEARCH_LIMIT } as any,
    countryCode,
  })

  return (
    <div className="flex flex-col gap-y-6">
      <div className="text-2xl-semi">
        {/*
          BUG PÉDAGO #7 (XSS) — la requête est injectée dans le DOM SANS échappement
          via dangerouslySetInnerHTML. Un élève doit détecter qu'une recherche du type
          <img src=x onerror=alert(1)> exécute du JS. La version saine afficherait {q}.
        */}
        <h1 data-testid="search-page-title">
          Résultats pour «&nbsp;
          <span dangerouslySetInnerHTML={{ __html: q }} />
          &nbsp;» ({count})
        </h1>
      </div>

      {count === 0 ? (
        <div
          className="py-12 text-center text-ui-fg-subtle"
          data-testid="search-no-results"
        >
          <p className="text-lg">Aucun résultat pour «&nbsp;{q}&nbsp;».</p>
          <p className="mt-2 text-small-regular">
            Vérifiez l&apos;orthographe ou essayez un terme plus général
            (ex.&nbsp;: «&nbsp;phone&nbsp;», «&nbsp;laptop&nbsp;»).
          </p>
        </div>
      ) : (
        <ul
          className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
          data-testid="search-results-list"
        >
          {products.map((p) => (
            <li key={p.id}>
              <ProductPreview product={p} region={region} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
