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

// ------------------------------------------------------------
// Simulateur de pannes (commun ZotoBank / ZotoShop / ZotoCare)
// ------------------------------------------------------------
// Activé PAR REQUÊTE uniquement (jamais pour les autres élèves) :
//   En-tête X-Zoto-Chaos: latency=<ms>; status=429|500|502|503|504; fail-rate=0..1
// La vitrine transmet aussi le cookie zoto_chaos sous forme d'en-tête.
const CHAOS_STATUS = new Set([429, 500, 502, 503, 504])
const CHAOS_MESSAGES: Record<number, string> = {
  429: "Trop de requêtes. Réessayez plus tard.",
  500: "Erreur interne du serveur.",
  502: "Passerelle en erreur : le prestataire de paiement répond mal.",
  503: "Service temporairement indisponible.",
  504: "Délai dépassé : le prestataire de paiement n'a pas répondu à temps.",
}

async function simulateChaos(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const raw = req.headers["x-zoto-chaos"]
  if (!raw || process.env.CHAOS_ENABLED === "false") return next()
  let latency = 0
  let status: number | null = null
  let failRate = 1
  for (const part of decodeURIComponent(String(raw)).split(/[;,]/)) {
    const [k, v] = part.split("=").map((x) => x.trim().toLowerCase())
    const n = Number(v)
    if (k === "latency" && Number.isFinite(n)) latency = Math.min(Math.max(n, 0), 30_000)
    if (k === "status" && CHAOS_STATUS.has(n)) status = n
    if (k === "fail-rate" && Number.isFinite(n)) failRate = Math.min(Math.max(n, 0), 1)
  }
  if (latency) await new Promise((r) => setTimeout(r, latency))
  if (status && Math.random() < failRate) {
    res.setHeader("X-Zoto-Chaos-Applied", `status=${status}`)
    if (status === 429 || status === 503) res.setHeader("Retry-After", "5")
    return res.status(status).json({ type: "chaos", message: CHAOS_MESSAGES[status], chaos: true })
  }
  return next()
}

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
    { matcher: "/store/*", middlewares: [simulateChaos] },
    { matcher: "/auth/*", middlewares: [simulateChaos] },
    { matcher: "/store/carts/:id/promotions", method: ["POST"], middlewares: [rejectExpiredPromoCodes] },
    { matcher: "/store/carts/:id", method: ["POST"], middlewares: [rejectExpiredPromoCodes] },
  ],
})
