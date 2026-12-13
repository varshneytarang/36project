import { useEffect } from 'react'
import { getWhatsAppUrl } from '../content/site'
import { fireGenerateLead, trackPageView } from '../analytics/ga'
import { Seo } from '../seo/Seo'
import { pages } from '../seo/pages'
import { ConsentBanner } from '../analytics/ConsentBanner'

export default function ThankYou() {
  useEffect(() => {
    trackPageView(window.location.pathname)
    if (new URLSearchParams(window.location.search).get('lead') === '1') {
      fireGenerateLead()
    }
  }, [])

  return (
    <>
      <Seo page={pages.thankYou} />
      <main className="utility-page">
        <a className="skip-link" href="#utility-main">Skip to content</a>
        <section className="utility-sheet thank-you-sheet" id="utility-main">
          <span className="eyebrow">Demo request received</span>
          <div className="thank-you-mark" aria-hidden="true">✓</div>
          <h1>Thank you.</h1>
          <p>We will reply on WhatsApp or email.</p>
          <div className="utility-actions">
            <a className="key-button" href="/">
              Back to the home page
              <svg aria-hidden="true" focusable="false" className="arrow-icon" viewBox="0 0 20 20"><path d="M3 10h13M10 4l6 6-6 6" /></svg>
            </a>
            <a className="key-button key-button--secondary" href={getWhatsAppUrl()} target="_blank" rel="noreferrer">
              Chat on WhatsApp
              <svg aria-hidden="true" focusable="false" className="arrow-icon" viewBox="0 0 20 20"><path d="M3 10h13M10 4l6 6-6 6" /></svg>
            </a>
          </div>
        </section>
        <ConsentBanner />
      </main>
    </>
  )
}
