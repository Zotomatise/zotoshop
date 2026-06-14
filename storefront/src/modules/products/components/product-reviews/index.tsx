import { getProductReviews } from "@lib/data/reviews"
import StarRating from "./star-rating"
import ReviewForm from "./review-form"

/**
 * Section avis d'une page produit : note moyenne, liste des avis, formulaire.
 */
export default async function ProductReviews({
  productId,
}: {
  productId: string
}) {
  const { reviews, count, average } = await getProductReviews(productId)

  return (
    <div
      className="content-container my-16 flex flex-col gap-y-8"
      data-testid="product-reviews"
      id="avis"
    >
      <div className="flex flex-col gap-y-2">
        <h2 className="text-2xl-semi">Avis clients</h2>
        <div className="flex items-center gap-x-3">
          <StarRating value={average} />
          <span
            className="text-ui-fg-subtle text-small-regular"
            data-testid="reviews-summary"
          >
            {count > 0
              ? `${average} / 5 — ${count} avis`
              : "Aucun avis pour le moment"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 small:grid-cols-2 gap-8">
        <div className="flex flex-col gap-y-6">
          {count === 0 ? (
            <p
              className="text-ui-fg-subtle"
              data-testid="reviews-empty"
            >
              Soyez le premier à donner votre avis sur ce produit.
            </p>
          ) : (
            <ul className="flex flex-col gap-y-6" data-testid="reviews-list">
              {reviews.map((r) => (
                <li
                  key={r.id}
                  className="border-b border-ui-border-base pb-4"
                  data-testid="review-item"
                >
                  <div className="flex items-center gap-x-2 mb-1">
                    <StarRating value={r.rating} size="small" />
                    <span className="text-small-plus">{r.author_name}</span>
                  </div>
                  {r.title && (
                    <p className="text-base-semi">{r.title}</p>
                  )}
                  <p className="text-ui-fg-subtle text-small-regular">
                    {r.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ReviewForm productId={productId} />
      </div>
    </div>
  )
}
