/**
 * CalendlyWidget
 *
 * Loads Calendly's CSS + JS (both required for the popup) and exposes:
 *   - openCalendlyPopup()   — called by every "Book a Demo" button
 *   - CalendlyInlineWidget  — the full inline embed used on /book
 *
 * Per Calendly's official docs, both assets must be present for the popup
 * to work:
 *   https://calendly.com/assets/external/widget.css
 *   https://calendly.com/assets/external/widget.js
 *
 * We inject them once at module load time (async/non-blocking) so they
 * are ready before the first button click. The popup is then opened with
 * Calendly.initPopupWidget({ url }). Calendly removes its own overlay on
 * close, so no manual cleanup is needed.
 */

import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { fireCalendlyLead, trackBookCallClick } from '../analytics/ga'

const CALENDLY_CSS = 'https://calendly.com/assets/external/widget.css'
const CALENDLY_JS = 'https://calendly.com/assets/external/widget.js'
const CALENDLY_ORIGIN = 'https://calendly.com'
const CSS_ID = '36p-calendly-css'
const JS_ID = '36p-calendly-js'

// ---------------------------------------------------------------------------
// Asset loading — called once, safe to call multiple times
// ---------------------------------------------------------------------------

function injectCalendlyAssets() {
  if (typeof document === 'undefined') return

  if (!document.getElementById(CSS_ID)) {
    const link = document.createElement('link')
    link.id = CSS_ID
    link.rel = 'stylesheet'
    link.href = CALENDLY_CSS
    document.head.appendChild(link)
  }

  if (!document.getElementById(JS_ID)) {
    const script = document.createElement('script')
    script.id = JS_ID
    script.src = CALENDLY_JS
    script.async = true
    document.head.appendChild(script)
  }
}

// Inject as soon as this module is imported (non-blocking)
injectCalendlyAssets()

// ---------------------------------------------------------------------------
// postMessage listener — attached once
// ---------------------------------------------------------------------------

/** Returns true only for genuine Calendly postMessage events */
function isCalendlyEvent(e: MessageEvent): boolean {
  return (
    e.origin === CALENDLY_ORIGIN &&
    typeof e.data === 'object' &&
    e.data !== null &&
    typeof (e.data as Record<string, unknown>).event === 'string' &&
    ((e.data as Record<string, unknown>).event as string).startsWith('calendly.')
  )
}

let messageListenerAttached = false
function attachCalendlyListener() {
  if (messageListenerAttached || typeof window === 'undefined') return
  messageListenerAttached = true
  window.addEventListener('message', (e: MessageEvent) => {
    if (!isCalendlyEvent(e)) return
    const data = e.data as { event: string }
    if (data.event === 'calendly.event_scheduled') {
      fireCalendlyLead()
    }
  })
}

// ---------------------------------------------------------------------------
// UTM helper
// ---------------------------------------------------------------------------

function buildCalendlyUrl(base: string): string {
  if (typeof window === 'undefined') return base
  const params = new URLSearchParams(window.location.search)
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
  const utmParams = new URLSearchParams()
  utmKeys.forEach((key) => {
    const value = params.get(key)
    if (value) utmParams.set(key, value)
  })
  return base + (utmParams.toString() ? '?' + utmParams.toString() : '')
}

// ---------------------------------------------------------------------------
// Popup — called by every "Book a Demo" button
// ---------------------------------------------------------------------------

export function openCalendlyPopup(location: string) {
  trackBookCallClick(location)
  attachCalendlyListener()

  const url = buildCalendlyUrl(site.config.calendlyUrl)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Calendly = (window as any).Calendly

  if (typeof Calendly?.initPopupWidget === 'function') {
    Calendly.initPopupWidget({ url })
  } else {
    // Script not ready yet — wait for it then open
    const script = document.getElementById(JS_ID) as HTMLScriptElement | null
    if (script) {
      script.addEventListener(
        'load',
        () => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const C = (window as any).Calendly
          if (typeof C?.initPopupWidget === 'function') {
            C.initPopupWidget({ url })
          } else {
            window.open(url, '_blank', 'noopener,noreferrer')
          }
        },
        { once: true },
      )
    } else {
      // Assets not injected yet (e.g. SSR edge case) — open in new tab
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }
}

// ---------------------------------------------------------------------------
// Inline embed — used on /book
// ---------------------------------------------------------------------------

type CalendlyInlineWidgetProps = {
  url?: string
}

export function CalendlyInlineWidget({ url }: CalendlyInlineWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)

  const calendlyUrl = url ?? site.config.calendlyUrl

  useEffect(() => {
    attachCalendlyListener()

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

    function initInline() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const Calendly = (window as any).Calendly
      if (typeof Calendly?.initInlineWidget === 'function' && containerRef.current) {
        Calendly.initInlineWidget({
          url: buildCalendlyUrl(calendlyUrl),
          parentElement: containerRef.current,
        })
      } else {
        setError(true)
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (typeof (window as any).Calendly !== 'undefined') {
      initInline()
    } else {
      const script = document.getElementById(JS_ID) as HTMLScriptElement | null
      if (script) {
        script.addEventListener('load', initInline, { once: true })
      } else {
        // Assets not injected yet — inject now then wait
        injectCalendlyAssets()
        const newScript = document.getElementById(JS_ID) as HTMLScriptElement | null
        newScript?.addEventListener('load', initInline, { once: true })
      }
    }

    // Failsafe: remove loading state after 8 s regardless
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
        <a className="key-button" href={calendlyUrl} target="_blank" rel="noreferrer">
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
      <div
        ref={containerRef}
        className={`calendly-inline-container${loaded ? ' is-loaded' : ''}`}
        style={{ minWidth: '320px', height: '700px' }}
        aria-label="Book a 30-minute discovery call with 36 Project"
      />
    </div>
  )
}
