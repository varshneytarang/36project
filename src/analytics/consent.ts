export type ConsentChoice = 'granted' | 'denied'

export type StoredConsent = {
  choice: ConsentChoice
  timestamp: number
}

export const CONSENT_KEY = '36p-consent-v2'
export const CONSENT_MAX_AGE = 365 * 24 * 60 * 60 * 1000

export function getStoredConsent(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredConsent
    if (!parsed.choice || !parsed.timestamp) return null
    if (Date.now() - parsed.timestamp > CONSENT_MAX_AGE) return null
    return parsed
  } catch {
    return null
  }
}

export function storeConsent(choice: ConsentChoice) {
  localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, timestamp: Date.now() }))
}
