import { site } from '../content/site'
import type { ConsentChoice } from './consent'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

let consentResolved = false
let analyticsGranted = false
let analyticsLoaded = false
const pendingPageViews = new Set<string>()
let pendingLead = false

function gtag(...args: unknown[]) {
  window.dataLayer ||= []
  window.dataLayer.push(args)
  window.gtag ||= (...values: unknown[]) => {
    window.dataLayer?.push(values)
  }
}

export function setConsentDefault(regulated: boolean) {
  consentResolved = true
  analyticsGranted = !regulated
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || ((...args: unknown[]) => window.dataLayer?.push(args))
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: regulated ? 'denied' : 'granted',
  })
}

export function updateConsent(choice: ConsentChoice) {
  consentResolved = true
  analyticsGranted = choice === 'granted'
  gtag('consent', 'update', {
    analytics_storage: choice,
  })
  if (!analyticsGranted) {
    pendingPageViews.clear()
    pendingLead = false
    return
  }
  loadAnalytics()
  flushPendingEvents()
}

export function loadAnalytics() {
  const id = site.config.gaMeasurementId
  if (!id) return false
  if (analyticsLoaded || document.querySelector(`script[data-ga-id="${id}"]`)) {
    analyticsLoaded = true
    return true
  }
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  script.dataset.gaId = id
  document.head.appendChild(script)
  gtag('js', new Date())
  gtag('config', id, { send_page_view: false })
  analyticsLoaded = true
  return true
}

export function trackPageView(path: string) {
  if (!consentResolved) {
    pendingPageViews.add(path)
    return
  }
  if (!analyticsGranted) {
    pendingPageViews.add(path)
    return
  }
  if (!analyticsLoaded) {
    pendingPageViews.add(path)
    loadAnalytics()
  }
  if (analyticsLoaded) sendPageView(path)
}

export function trackWhatsappClick(linkLocation: string) {
  if (!consentResolved || !analyticsGranted || !analyticsLoaded) return
  gtag('event', 'whatsapp_click', { link_location: linkLocation })
}

export function trackBookCallClick(location: string) {
  if (!consentResolved || !analyticsGranted) return
  if (!analyticsLoaded) loadAnalytics()
  if (!analyticsLoaded) return
  gtag('event', 'book_call_click', { link_location: location })
}

export function fireCalendlyLead() {
  if (sessionStorage.getItem('36p-calendly-lead') === '1') return
  if (!consentResolved || !analyticsGranted) return
  if (!analyticsLoaded) loadAnalytics()
  if (!analyticsLoaded) return
  sessionStorage.setItem('36p-calendly-lead', '1')
  gtag('event', 'generate_lead', { method: 'calendly' })
}

export function fireGenerateLead() {
  if (sessionStorage.getItem('36p-lead-counted') === '1') return
  if (!consentResolved) {
    pendingLead = true
    return
  }
  if (!analyticsGranted) return
  if (!analyticsLoaded) {
    pendingLead = true
    loadAnalytics()
  }
  if (!analyticsLoaded) return
  sendGenerateLead()
}

function flushPendingEvents() {
  if (!analyticsGranted || !loadAnalytics()) return
  pendingPageViews.forEach(sendPageView)
  pendingPageViews.clear()
  if (pendingLead) sendGenerateLead()
  pendingLead = false
}

function sendPageView(path: string) {
  gtag('event', 'page_view', {
    page_location: `https://www.36project.in${path}`,
    page_path: path,
  })
}

function sendGenerateLead() {
  if (sessionStorage.getItem('36p-lead-counted') === '1') return
  sessionStorage.setItem('36p-lead-counted', '1')
  gtag('event', 'generate_lead')
}
