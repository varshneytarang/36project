import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { getStoredConsent, storeConsent, type ConsentChoice } from './consent'
import { setConsentDefault, trackWhatsappClick, updateConsent } from './ga'
import { site } from '../content/site'

const REGIONS = new Set([
  'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH',
])

async function regionNeedsConsent() {
  if (site.config.consentScope === 'everyone') return true
  try {
    const response = await fetch('/api/region')
    if (response.ok) {
      const data = await response.json() as { country?: string }
      if (data.country) return REGIONS.has(data.country.toUpperCase())
    }
  } catch {
    // Browser fallback below.
  }
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    return timezone.startsWith('Europe/') || timezone.startsWith('Atlantic/Reykjavik') ||
      timezone.startsWith('Atlantic/Madeira') || timezone.startsWith('Atlantic/Canary') ||
      timezone.startsWith('Atlantic/Azores')
  } catch {
    return true
  }
}

export function ConsentBanner() {
  const reduceMotion = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [introDone, setIntroDone] = useState(
    typeof document !== 'undefined' && document.documentElement.dataset.intro !== 'pending',
  )

  useEffect(() => {
    let cancelled = false
    const observer = new MutationObserver(() => {
      setIntroDone(document.documentElement.dataset.intro !== 'pending')
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-intro'] })

    async function initialise() {
      const regulated = await regionNeedsConsent()
      setConsentDefault(regulated)
      const stored = getStoredConsent()
      if (stored) {
        updateConsent(stored.choice)
      } else if (!regulated) {
        storeConsent('granted')
        updateConsent('granted')
      } else if (!cancelled) {
        setVisible(true)
      }
    }
    void initialise()
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const reopen = () => setVisible(true)
    const handleWhatsappClick = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!target || !/^https:\/\/wa\.me\//i.test(target.href)) return
      trackWhatsappClick(target.className || target.getAttribute('aria-label') || 'unknown')
    }
    window.addEventListener('36project:cookie-settings', reopen)
    document.addEventListener('pointerdown', handleWhatsappClick)
    return () => {
      window.removeEventListener('36project:cookie-settings', reopen)
      document.removeEventListener('pointerdown', handleWhatsappClick)
    }
  }, [])

  function choose(choice: ConsentChoice) {
    storeConsent(choice)
    updateConsent(choice)
    setVisible(false)
  }

  return (
    <AnimatePresence>
      {visible && introDone && (
        <motion.aside
          className="consent-banner"
          role="dialog"
          aria-label="Cookie consent"
          aria-modal="false"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
        >
          <span className="consent-tape consent-tape--one" aria-hidden="true" />
          <span className="consent-tape consent-tape--two" aria-hidden="true" />
          <p>We use Google Analytics to see which pages help. Okay?</p>
          <div className="consent-actions">
            <button className="key-button" type="button" onClick={() => choose('granted')}>Accept</button>
            <button className="key-button key-button--secondary" type="button" onClick={() => choose('denied')}>No thanks</button>
          </div>
          <a href="/privacy">Privacy Policy</a>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
