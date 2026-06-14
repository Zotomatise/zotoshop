"use client"

import { Button, Input, Label, Text, clx } from "@medusajs/ui"
import { useState } from "react"
import ErrorMessage from "../error-message"

/**
 * Formulaire de carte bancaire SIMULÉ (aucun vrai paiement, aucun service externe).
 * Pensé pour l'entraînement QA : comportements déterministes via cartes de test.
 *
 * Cartes de test :
 *  - 4242 4242 4242 4242 -> paiement accepté
 *  - 4000 0000 0000 0002 -> carte refusée
 *  - 4000 0000 0000 9995 -> fonds insuffisants
 *  - 4000 0000 0000 3220 -> authentification 3D Secure requise, puis acceptée
 *  - tout autre numéro     -> numéro de carte invalide
 */

const TEST_CARDS: Record<
  string,
  { outcome: "success" | "declined" | "insufficient" | "3ds"; brand: string }
> = {
  "4242424242424242": { outcome: "success", brand: "Visa" },
  "4000000000000002": { outcome: "declined", brand: "Visa" },
  "4000000000009995": { outcome: "insufficient", brand: "Visa" },
  "4000000000003220": { outcome: "3ds", brand: "Visa" },
}

type AuthResult = { brand: string; last4: string }

const formatCardNumber = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim()

const formatExpiry = (v: string) => {
  const digits = v.replace(/\D/g, "").slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

const SimulatedCardForm = ({
  onAuthorized,
}: {
  onAuthorized: (result: AuthResult) => void | Promise<void>
}) => {
  const [number, setNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [holder, setHolder] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [threeDS, setThreeDS] = useState<AuthResult | null>(null)

  const validateFormat = (): string | null => {
    const raw = number.replace(/\s/g, "")
    if (!holder.trim()) return "Veuillez saisir le nom du titulaire."
    if (raw.length < 13) return "Numéro de carte incomplet."

    const m = expiry.match(/^(\d{2})\/(\d{2})$/)
    if (!m) return "Date d'expiration invalide (format MM/AA)."
    const month = parseInt(m[1], 10)
    const year = 2000 + parseInt(m[2], 10)
    if (month < 1 || month > 12) return "Mois d'expiration invalide."
    const now = new Date()
    const endOfMonth = new Date(year, month, 0, 23, 59, 59)
    if (endOfMonth < now) return "Carte expirée."

    if (!/^\d{3,4}$/.test(cvc)) return "Code de sécurité (CVC) invalide."
    return null
  }

  const authorize = async () => {
    setError(null)

    const formatError = validateFormat()
    if (formatError) {
      setError(formatError)
      return
    }

    const raw = number.replace(/\s/g, "")
    const card = TEST_CARDS[raw]
    const last4 = raw.slice(-4)

    setLoading(true)
    // Petit délai pour simuler l'appel à la banque
    await new Promise((r) => setTimeout(r, 900))
    setLoading(false)

    if (!card) {
      setError("Numéro de carte invalide.")
      return
    }

    switch (card.outcome) {
      case "declined":
        setError("Votre carte a été refusée (card_declined).")
        return
      case "insufficient":
        setError("Paiement refusé : fonds insuffisants.")
        return
      case "3ds":
        // Déclenche le challenge 3D Secure simulé
        setThreeDS({ brand: card.brand, last4 })
        return
      case "success":
        await onAuthorized({ brand: card.brand, last4 })
        return
    }
  }

  // Panneau 3D Secure simulé
  if (threeDS) {
    return (
      <div
        className="mt-4 rounded-rounded border border-ui-border-base p-6 bg-ui-bg-subtle"
        data-testid="card-3ds-challenge"
      >
        <Text className="text-base-semi mb-1">Authentification 3D Secure</Text>
        <Text className="text-small-regular text-ui-fg-subtle mb-4">
          Votre banque demande une confirmation pour la carte{" "}
          {threeDS.brand} •••• {threeDS.last4}.
        </Text>
        <div className="flex gap-x-3">
          <Button
            data-testid="card-3ds-confirm-button"
            isLoading={loading}
            onClick={async () => {
              setLoading(true)
              await new Promise((r) => setTimeout(r, 700))
              setLoading(false)
              await onAuthorized(threeDS)
            }}
          >
            Valider l&apos;authentification
          </Button>
          <Button
            variant="secondary"
            data-testid="card-3ds-cancel-button"
            onClick={() => {
              setThreeDS(null)
              setError("Authentification 3D Secure annulée.")
            }}
          >
            Annuler
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="mt-4 rounded-rounded border border-ui-border-base p-6"
      data-testid="simulated-card-form"
    >
      <div className="flex flex-col gap-y-4">
        <div>
          <Label htmlFor="card-number" className="txt-medium-plus mb-1 block">
            Numéro de carte
          </Label>
          <Input
            id="card-number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={number}
            onChange={(e) => setNumber(formatCardNumber(e.target.value))}
            data-testid="card-number-input"
          />
        </div>

        <div className="flex gap-x-4">
          <div className="flex-1">
            <Label htmlFor="card-expiry" className="txt-medium-plus mb-1 block">
              Expiration
            </Label>
            <Input
              id="card-expiry"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/AA"
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              data-testid="card-expiry-input"
            />
          </div>
          <div className="flex-1">
            <Label htmlFor="card-cvc" className="txt-medium-plus mb-1 block">
              CVC
            </Label>
            <Input
              id="card-cvc"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
              data-testid="card-cvc-input"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="card-holder" className="txt-medium-plus mb-1 block">
            Titulaire de la carte
          </Label>
          <Input
            id="card-holder"
            autoComplete="cc-name"
            placeholder="Prénom Nom"
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            data-testid="card-holder-input"
          />
        </div>

        <ErrorMessage error={error} data-testid="card-payment-error" />

        <Button
          size="large"
          isLoading={loading}
          onClick={authorize}
          data-testid="simulated-pay-button"
        >
          Valider le paiement
        </Button>

        <details className="text-small-regular text-ui-fg-subtle">
          <summary className="cursor-pointer" data-testid="test-cards-toggle">
            Cartes de test (entraînement QA)
          </summary>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>4242 4242 4242 4242 : paiement accepté</li>
            <li>4000 0000 0000 0002 : carte refusée</li>
            <li>4000 0000 0000 9995 : fonds insuffisants</li>
            <li>4000 0000 0000 3220 : 3D Secure puis accepté</li>
            <li>Date future quelconque (ex. 12/30), CVC 3 chiffres</li>
          </ul>
        </details>
      </div>
    </div>
  )
}

export default SimulatedCardForm
