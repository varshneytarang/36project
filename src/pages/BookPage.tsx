import { useEffect } from 'react'
import { Seo } from '../seo/Seo'
import { pages } from '../seo/pages'
import { site, getWhatsAppUrl } from '../content/site'
import { CalendlyInlineWidget } from '../components/CalendlyWidget'
import { ConsentBanner } from '../analytics/ConsentBanner'
import { trackPageView } from '../analytics/ga'

export default function BookPage() {
  useEffect(() => {
    trackPageView(window.location.pathname)
  }, [])

  return (
    <>
      <Seo page={pages.book} />
      <main className="utility-page book-page">
        <a className="skip-link" href="#book-content">Skip to content</a>
        <article className="privacy-sheet book-sheet" id="book-content">
          <span className="eyebrow">FREE DISCOVERY CALL · 30 MINUTES</span>
          <h1>Book a free discovery call.</h1>
          <p className="book-intro">
            Tell us what is slowing your team down. In 30 minutes we'll look
            at your operations, identify a practical first step, and show you
            what a working prototype could look like for your business.
          </p>
          <p className="book-meta">
            <strong>Who it's for:</strong> founders and operations leads at growing
            Indian businesses ready to explore AI automation, a custom CRM/ERP,
            or a WhatsApp chatbot.
          </p>

          <CalendlyInlineWidget />

          <p className="book-fallback">
            Calendar not showing?{' '}
            <a
              href={site.config.calendlyUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open booking page in a new tab ↗
            </a>
          </p>

          <nav className="utility-links" aria-label="Related pages">
            <a href="/">Back to home</a>
            <a href={getWhatsAppUrl()} target="_blank" rel="noreferrer">
              WhatsApp us instead
            </a>
            <a href="/#solutions">Our AI solutions</a>
          </nav>
        </article>
        <ConsentBanner />
      </main>
    </>
  )
}
