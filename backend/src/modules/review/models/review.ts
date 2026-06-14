import { model } from "@medusajs/framework/utils"

/**
 * Avis produit (module custom ZotoShop).
 * Stocke une note (1-5), un titre optionnel, un commentaire et l'auteur.
 */
const Review = model.define("review", {
  id: model.id().primaryKey(),
  product_id: model.text().index(),
  rating: model.number(),
  title: model.text().nullable(),
  content: model.text(),
  author_name: model.text(),
  status: model.enum(["pending", "approved"]).default("approved"),
})

export default Review
