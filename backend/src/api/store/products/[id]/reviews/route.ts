import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { REVIEW_MODULE } from "../../../../../modules/review"
import ReviewModuleService from "../../../../../modules/review/service"

/**
 * GET /store/products/:id/reviews
 * Renvoie les avis approuvés d'un produit + note moyenne + nombre.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const reviewService: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)

  const reviews = await reviewService.listReviews(
    { product_id: id, status: "approved" },
    { order: { created_at: "DESC" } }
  )

  const count = reviews.length
  const average =
    count > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
      : 0

  res.json({ reviews, count, average })
}

/**
 * POST /store/products/:id/reviews
 * Crée un avis. Validation stricte avec messages d'erreur explicites.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const body = (req.body ?? {}) as {
    rating?: number
    title?: string
    content?: string
    author_name?: string
  }

  const rating = Number(body.rating)
  if (!rating || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
    return res
      .status(400)
      .json({ message: "La note doit être un entier compris entre 1 et 5." })
  }

  if (!body.content || !body.content.trim()) {
    return res
      .status(400)
      .json({ message: "Le commentaire est obligatoire." })
  }

  if (!body.author_name || !body.author_name.trim()) {
    return res.status(400).json({ message: "Le nom est obligatoire." })
  }

  const reviewService: ReviewModuleService = req.scope.resolve(REVIEW_MODULE)

  const created = await reviewService.createReviews({
    product_id: id,
    rating,
    title: body.title?.trim() || null,
    content: body.content.trim(),
    author_name: body.author_name.trim(),
    status: "approved",
  })

  res.status(201).json({ review: created })
}
