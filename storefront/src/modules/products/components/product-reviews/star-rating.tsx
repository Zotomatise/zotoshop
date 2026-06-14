import { clx } from "@medusajs/ui"

/**
 * Affichage en étoiles (lecture seule). value = note sur 5.
 */
export default function StarRating({
  value,
  size = "base",
}: {
  value: number
  size?: "base" | "small"
}) {
  const full = Math.round(value)
  return (
    <span
      className={clx("inline-flex", size === "small" ? "text-sm" : "text-lg")}
      aria-label={`Note ${value} sur 5`}
      data-testid="star-rating"
      data-rating={value}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={clx(i <= full ? "text-yellow-400" : "text-ui-fg-muted")}
        >
          ★
        </span>
      ))}
    </span>
  )
}
