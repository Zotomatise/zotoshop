"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"
import { revalidateTag } from "next/cache"

export type StoreReview = {
  id: string
  product_id: string
  rating: number
  title: string | null
  content: string
  author_name: string
  created_at: string
}

export type ReviewsResponse = {
  reviews: StoreReview[]
  count: number
  average: number
}

export async function getProductReviews(
  productId: string
): Promise<ReviewsResponse> {
  try {
    return await sdk.client.fetch<ReviewsResponse>(
      `/store/products/${productId}/reviews`,
      {
        method: "GET",
        headers: { ...(await getAuthHeaders()) },
        cache: "no-store",
      }
    )
  } catch (e) {
    return { reviews: [], count: 0, average: 0 }
  }
}

/**
 * Crée un avis. Retourne { success } ou { error } avec le message du backend
 * (ex. "La note doit être un entier compris entre 1 et 5.") pour affichage.
 */
export async function addProductReview(
  productId: string,
  data: { rating: number; title?: string; content: string; author_name: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    await sdk.client.fetch(`/store/products/${productId}/reviews`, {
      method: "POST",
      headers: { ...(await getAuthHeaders()) },
      body: data,
    })
    revalidateTag("products")
    return { success: true }
  } catch (e: any) {
    const message =
      e?.message ||
      "Une erreur est survenue lors de l'envoi de votre avis."
    return { success: false, error: message }
  }
}
