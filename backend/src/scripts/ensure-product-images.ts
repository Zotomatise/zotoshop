// ============================================================
// ZotoShop — Photos produit (idempotent, lancé à chaque démarrage)
// ============================================================
// Le seed ne tourne qu'à la première installation : ce script remet la bonne
// photo sur un produit déjà en base si elle a changé dans product-photos.ts.

import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { PRODUCT_PHOTOS } from "./product-photos"

export default async function ensureProductImages({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productService = container.resolve(Modules.PRODUCT)

  const products = await productService.listProducts(
    { handle: Object.keys(PRODUCT_PHOTOS) },
    { relations: ["images"] }
  )

  for (const product of products) {
    const url = PRODUCT_PHOTOS[product.handle]
    const images = product.images ?? []
    if (product.thumbnail === url && images.length === 1 && images[0].url === url) continue
    await productService.updateProducts(product.id, { thumbnail: url, images: [{ url }] })
    logger.info(`Photo ${product.handle} : mise à jour`)
  }
}
