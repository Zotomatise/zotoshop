import { Metadata } from "next"
import WishlistTemplate from "@modules/wishlist/templates/wishlist-template"

export const metadata: Metadata = {
  title: "Mes favoris",
  description: "Vos produits favoris sur ZotoShop.",
}

export default async function WishlistPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  return <WishlistTemplate countryCode={countryCode} />
}
