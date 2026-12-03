// ============================================================
// ZotoShop — Middlewares API
// ============================================================
// Code promo dont la campagne est terminée (ou pas commencée) : Medusa
// l'ignore sans rien dire. Une vraie boutique répond par une erreur claire,
// on renvoie donc 400 « Le code promo X a expiré. »

import {
  defineMiddlewares,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"

async function rejectExpiredPromoCodes(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) {
  const body = (req.body ?? {}) as { promo_codes?: unknown }
  const codes = Array.isArray(body.promo_codes)
    ? body.promo_codes.filter((c): c is string => typeof c === "string")
    : []
  if (codes.length === 0) return next()

  const promotionService = req.scope.resolve(Modules.PROMOTION)
  const promotions = await promotionService.listPromotions(
    { code: codes },
    { relations: ["campaign"] }
  )

  const now = Date.now()
  const outOfDates = promotions.find((p) => {
    const endsAt = p.campaign?.ends_at ? new Date(p.campaign.ends_at).getTime() : null
    const startsAt = p.campaign?.starts_at ? new Date(p.campaign.starts_at).getTime() : null
    return (endsAt !== null && endsAt < now) || (startsAt !== null && startsAt > now)
  })

  if (outOfDates) {
    return res.status(400).json({
      type: "invalid_data",
      code: "promotion_expired",
      message: `Le code promo ${outOfDates.code} a expiré.`,
    })
  }
  return next()
}

export default defineMiddlewares({
  routes: [
    { matcher: "/store/carts/:id/promotions", method: ["POST"], middlewares: [rejectExpiredPromoCodes] },
    { matcher: "/store/carts/:id", method: ["POST"], middlewares: [rejectExpiredPromoCodes] },
  ],
})
