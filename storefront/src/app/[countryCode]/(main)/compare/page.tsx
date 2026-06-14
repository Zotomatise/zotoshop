import { Metadata } from "next"
import CompareTemplate from "@modules/compare/templates/compare-template"

export const metadata: Metadata = {
  title: "Comparateur",
  description: "Comparez les produits ZotoShop.",
}

export default async function ComparePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  return <CompareTemplate countryCode={countryCode} />
}
