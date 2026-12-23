/**
 * CalendlyWidget
 *
 * Handles three responsibilities:
 *   1. Lazy-loading the Calendly widget script exactly once per page lifecycle
 *   2. Rendering an inline embed (used on /book)
 *   3. Exposing openCalendlyPopup() for button clicks elsewhere
 *
 * The Calendly widget script is loaded only when:
 *   a) The /book page mounts (inline embed), OR
 *   b) A visitor first clicks a "Book a call" button (popup)
 *
 * postMessage events from Calendly are listened to globally (once) and
 * guarded to accept only messages from https://calendly.com.
 */

import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { fireCalendlyLead, trackBookCallClick } from '../analytics/ga'

const WIDGET_SCRIPT_SRC = 'https://assets.calendly.com/assets/external/widget.js'
const WIDGET_SCRIPT_ID = '36p-calendly-script'
const CALENDLY_ORIGIN = 'https://calendly.com'

/** Returns true if the message came from Calendly */
function isCalendlyEvent(e: MessageEvent): boolean {
  return (
    e.origin === CALENDLY_ORIGIN &&
    typeof e.data === 'object' &&
    e.data !== null &&
    typeof (e.data as Record<string, unknown>).event === 'string' &&
    ((e.data as Record<string, unknown>).event as string).startsWith('calendly.')
  )
}

/** Load the Calendly widget script once. Calls onReady when done. */
export function loadCalendlyScript(onReady?: () => void) {
  if (document.getElementById(WIDGET_SCRIPT_ID)) {
    onReady?.()
    return
  }
  const script = document.createElement('script')
  script.id = WIDGET_SCRIPT_ID
  script.src = WIDGET_SCRIPT_SRC
  script.async = true
  if (onReady) script.addEventListener('load', onReady, { once: true })
  document.head.appendChild(script)
}

/** Attach the global postMessage listener exactly once per page lifecycle. */
let messageListenerAttached = false
export function attachCalendlyListener() {
  if (messageListenerAttached) return
  messageListenerAttached = true

  window.addEventListener('message', (e: MessageEvent) => {
    if (!isCalendlyEvent(e)) return
    const data = e.data as { event: string }
    if (data.event === 'calendly.event_scheduled') {
      fireCalendlyLead()
    }
  })
}

/** Open Calendly as a popup. Loads script first if not already loaded. */
export function openCalendlyPopup(location: string) {
  trackBookCallClick(location)

  // Build URL with any UTM params present on the current page
  const params = new URLSearchParams(window.location.search)
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
  const utmParams = new URLSearchParams()
  utmKeys.forEach((key) => {
    const value = params.get(key)
    if (value) utmParams.set(key, value)
  })
  const url = site.config.calendlyUrl + (utmParams.toString() ? '?' + utmParams.toString() : '')

  function doOpen() {
    attachCalendlyListener()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Calendly = (window as any).Calendly
    if (typeof Calendly?.initPopupWidget === 'function') {
      // Calendly injects a .calendly-overlay div on first open and hides
      // (but never removes) it on close. Calling initPopupWidget again
      // while that node exists is a no-op. Remove it first so every click
      // opens a fresh popup.
      document.querySelector('.calendly-overlay')?.remove()
      Calendly.initPopupWidget({ url })
    } else {
      // Script loaded but Calendly not ready — open in new tab as fallback
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (typeof (window as any).Calendly !== 'undefined') {
    doOpen()
  } else {
    loadCalendlyScript(doOpen)
  }
}

// ---------------------------------------------------------------------------
// Inline embed component (used on /book)
// ---------------------------------------------------------------------------

type CalendlyInlineWidgetProps = {
  /** Override Calendly URL; defaults to site.config.calendlyUrl */
  url?: string
}

export function CalendlyInlineWidget({ url }: CalendlyInlineWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  const calendlyUrl = url ?? site.config.calendlyUrl

  // Build URL with current page UTM params
  function buildUrl() {
    const params = new URLSearchParams(window.location.search)
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    const utmParams = new URLSearchParams()
    utmKeys.forEach((key) => {
      const value = params.get(key)
      if (value) utmParams.set(key, value)
    })
    return calendlyUrl + (utmParams.toString() ? '?' + utmParams.toString() : '')
  }

  useEffect(() => {
    attachCalendlyListener()

    // Show embed as loaded once Calendly fires its first view event
    function onMessage(e: MessageEvent) {
      if (!isCalendlyEvent(e)) return
      const data = e.data as { event: string }
      if (
        data.event === 'calendly.profile_page_viewed' ||
        data.event === 'calendly.event_type_viewed'
      ) {
        setLoaded(true)
      }
    }
    window.addEventListener('message', onMessage)

    // Load script then initialise inline widget
    loadCalendlyScript(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const Calendly = (window as any).Calendly
      if (typeof Calendly?.initInlineWidget === 'function' && containerRef.current) {
        Calendly.initInlineWidget({
          url: buildUrl(),
          parentElement: containerRef.current,
        })
      } else {
        setError(true)
      }
    })

    // Failsafe: if no event fires within 8s, still remove loading state
    const timer = window.setTimeout(() => setLoaded(true), 8000)

    return () => {
      window.removeEventListener('message', onMessage)
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) {
    return (
      <div className="calendly-error">
        <p>The calendar could not load.</p>
        <a
          className="key-button"
          href={calendlyUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open booking page ↗
        </a>
      </div>
    )
  }

  return (
    <div className="calendly-embed-wrap">
      {!loaded && (
        <div className="calendly-loading" aria-live="polite" aria-label="Loading booking calendar">
          <span className="calendly-loading-text">Loading calendar…</span>
        </div>
      )}
      {/* Reserved container: 700px height prevents CLS while Calendly loads */}
      <div
        ref={containerRef}
        className={`calendly-inline-container${loaded ? ' is-loaded' : ''}`}
        style={{ minWidth: '320px', height: '700px' }}
        aria-label="Book a 30-minute discovery call with 36 Project"
      />
    </div>
  )
}
