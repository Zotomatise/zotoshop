// ============================================================
// ZotoShop — Codes promo de formation (idempotent, lancé à chaque démarrage)
// ============================================================
// Tous les codes annoncés dans /guide existent VRAIMENT côté API Medusa :
// un test d'API voit le même comportement que l'interface.
//   ZOTO10    → -10 % sur la commande
//   ZOTO20    → -20 % sur la commande
//   FREESHIP  → livraison offerte (-100 % sur les frais de port)
//   EXPIRED   → campagne terminée : refusé par l'API
//   INVALID   → n'existe pas : refusé par l'API

import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

type PromoSpec = {
  code: string
  value: number
  target_type: "order" | "shipping_methods"
  ends_at?: Date
}

const PROMOS: PromoSpec[] = [
  { code: "ZOTO10", value: 10, target_type: "order" },
  { code: "ZOTO20", value: 20, target_type: "order" },
  { code: "FREESHIP", value: 100, target_type: "shipping_methods" },
  { code: "EXPIRED", value: 15, target_type: "order", ends_at: new Date("2025-01-01T00:00:00Z") },
]

export default async function ensurePromotions({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const promotionService = container.resolve(Modules.PROMOTION)

  for (const spec of PROMOS) {
    const existing = await promotionService.listPromotions(
      { code: spec.code },
      { relations: ["application_method", "campaign"] }
    )
    const current = existing[0]

    const matches =
      current &&
      current.application_method?.type === "percentage" &&
      Number(current.application_method?.value) === spec.value &&
      current.application_method?.target_type === spec.target_type &&
      Boolean(current.campaign?.ends_at) === Boolean(spec.ends_at)

    if (matches) {
      logger.info(`Promo ${spec.code} : déjà conforme`)
      continue
    }

    if (current) {
      // Ancienne définition (ex. ZOTO20 en montant fixe) : on la remplace
      await promotionService.softDeletePromotions([current.id])
      logger.info(`Promo ${spec.code} : ancienne définition remplacée`)
    }

    await promotionService.createPromotions([
      {
        code: spec.code,
        type: "standard",
        status: "active",
        is_automatic: false,
        application_method: {
          type: "percentage",
          target_type: spec.target_type,
          allocation: "across",
          value: spec.value,
        },
        ...(spec.ends_at
          ? {
              campaign: {
                name: `Campagne terminée (${spec.code})`,
                campaign_identifier: `formation-${spec.code.toLowerCase()}`,
                starts_at: new Date("2024-01-01T00:00:00Z"),
                ends_at: spec.ends_at,
              },
            }
          : {}),
      },
    ])
    logger.info(`Promo ${spec.code} : créée`)
  }
}
