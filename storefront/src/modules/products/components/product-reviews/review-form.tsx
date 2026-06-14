"use client"

import { Button, Input, Label, Textarea, clx } from "@medusajs/ui"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { addProductReview } from "@lib/data/reviews"

/**
 * Formulaire d'ajout d'avis. Validation côté client (feedback immédiat) +
 * gestion des erreurs renvoyées par le backend. États observables (data-testid).
 */
export default function ReviewForm({ productId }: { productId: string }) {
  const router = useRouter()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [author, setAuthor] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    // Validation côté client (messages immédiats)
    if (rating < 1 || rating > 5) {
      setError("Veuillez sélectionner une note (1 à 5 étoiles).")
      return
    }
    if (!content.trim()) {
      setError("Le commentaire est obligatoire.")
      return
    }
    if (!author.trim()) {
      setError("Le nom est obligatoire.")
      return
    }

    setSubmitting(true)
    const result = await addProductReview(productId, {
      rating,
      title: title.trim() || undefined,
      content: content.trim(),
      author_name: author.trim(),
    })
    setSubmitting(false)

    if (!result.success) {
      setError(result.error || "Échec de l'envoi de l'avis.")
      return
    }

    setSuccess(true)
    setRating(0)
    setTitle("")
    setContent("")
    setAuthor("")
    router.refresh()
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-y-4 rounded-rounded border border-ui-border-base p-6"
      data-testid="review-form"
    >
      <h3 className="text-base-semi">Laisser un avis</h3>

      <div>
        <Label className="txt-medium-plus mb-1 block">Votre note</Label>
        <div className="flex gap-x-1 text-2xl" data-testid="review-rating">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              type="button"
              key={i}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(i)}
              aria-label={`${i} étoile${i > 1 ? "s" : ""}`}
              data-testid={`review-star-${i}`}
              className={clx(
                "leading-none",
                (hover || rating) >= i ? "text-yellow-400" : "text-ui-fg-muted"
              )}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="review-title" className="txt-medium-plus mb-1 block">
          Titre (optionnel)
        </Label>
        <Input
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="review-title-input"
        />
      </div>

      <div>
        <Label htmlFor="review-content" className="txt-medium-plus mb-1 block">
          Votre commentaire
        </Label>
        <Textarea
          id="review-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          data-testid="review-content-input"
        />
      </div>

      <div>
        <Label htmlFor="review-author" className="txt-medium-plus mb-1 block">
          Votre nom
        </Label>
        <Input
          id="review-author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          data-testid="review-author-input"
        />
      </div>

      {error && (
        <p className="text-red-600 text-small-regular" data-testid="review-error">
          {error}
        </p>
      )}
      {success && (
        <p
          className="text-green-600 text-small-regular"
          data-testid="review-success"
        >
          Merci, votre avis a été publié.
        </p>
      )}

      <Button type="submit" isLoading={submitting} data-testid="review-submit">
        Publier mon avis
      </Button>
    </form>
  )
}
