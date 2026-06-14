import { Metadata } from "next"
import TrackOrderTemplate from "@modules/order/templates/track-order-template"

export const metadata: Metadata = {
  title: "Suivi de commande",
  description: "Suivez l'acheminement de votre commande ZotoShop.",
}

export default function TrackOrderPage() {
  return <TrackOrderTemplate />
}
