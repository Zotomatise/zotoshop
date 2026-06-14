"use client"

import { Button, Input, Label } from "@medusajs/ui"
import { useState } from "react"
import { trackOrder } from "@lib/data/orders"
import OrderStatusTimeline from "@modules/order/components/order-status-timeline"

type Result =
  | { found: true; order: { display_id: number; fulfillment_status?: string | null } }
  | { found: false; error: string }

export default function TrackOrderTemplate() {
  const [orderId, setOrderId] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    const r = await trackOrder(orderId)
    setResult(r as Result)
    setLoading(false)
  }

  return (
    <div className="content-container py-12 max-w-2xl" data-testid="track-order">
      <h1 className="text-2xl-semi mb-2">Suivi de commande</h1>
      <p className="text-ui-fg-subtle text-small-regular mb-6">
        Saisissez votre numéro de commande pour suivre son acheminement.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-y-3">
        <Label htmlFor="order-id" className="txt-medium-plus">
          Numéro de commande
        </Label>
        <div className="flex gap-x-2">
          <Input
            id="order-id"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="order_..."
            data-testid="track-order-input"
          />
          <Button type="submit" isLoading={loading} data-testid="track-order-submit">
            Suivre
          </Button>
        </div>
      </form>

      {result && !result.found && (
        <p className="mt-6 text-red-600" data-testid="track-order-error">
          {result.error}
        </p>
      )}

      {result && result.found && (
        <div
          className="mt-8 rounded-rounded border border-ui-border-base p-6"
          data-testid="track-order-result"
        >
          <p className="text-base-semi mb-6">
            Commande #{result.order.display_id}
          </p>
          <OrderStatusTimeline
            fulfillmentStatus={result.order.fulfillment_status}
          />
        </div>
      )}
    </div>
  )
}
