import { clx } from "@medusajs/ui"

/**
 * Frise de suivi de commande basée sur le fulfillment_status Medusa.
 * Étapes : Confirmée -> En préparation -> Expédiée -> Livrée.
 */
const STEPS = [
  { key: "confirmed", label: "Confirmée" },
  { key: "preparing", label: "En préparation" },
  { key: "shipped", label: "Expédiée" },
  { key: "delivered", label: "Livrée" },
]

function statusToStepIndex(fulfillmentStatus?: string | null): number {
  switch (fulfillmentStatus) {
    case "delivered":
    case "partially_delivered":
      return 3
    case "shipped":
    case "partially_shipped":
      return 2
    case "fulfilled":
    case "partially_fulfilled":
      return 1
    default:
      return 0 // not_fulfilled / inconnu -> Confirmée
  }
}

export default function OrderStatusTimeline({
  fulfillmentStatus,
}: {
  fulfillmentStatus?: string | null
}) {
  const current = statusToStepIndex(fulfillmentStatus)

  return (
    <div
      className="w-full"
      data-testid="order-status-timeline"
      data-current-step={current}
    >
      <div className="flex items-center">
        {STEPS.map((step, i) => {
          const done = i <= current
          return (
            <div key={step.key} className="flex-1 flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={clx(
                    "h-8 w-8 rounded-full flex items-center justify-center text-small-regular border",
                    done
                      ? "bg-zoto-cyan text-black border-zoto-cyan"
                      : "bg-transparent text-ui-fg-muted border-ui-border-base"
                  )}
                  data-testid={`step-${step.key}`}
                  data-done={done}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span
                  className={clx(
                    "mt-2 text-small-regular whitespace-nowrap",
                    done ? "text-ui-fg-base" : "text-ui-fg-muted"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={clx(
                    "flex-1 h-0.5 mx-2",
                    i < current ? "bg-zoto-cyan" : "bg-ui-border-base"
                  )}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
