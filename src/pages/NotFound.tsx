import { useEffect } from 'react'
import { Seo } from '../seo/Seo'
import { pages } from '../seo/pages'
import { getWhatsAppUrl } from '../content/site'
import { ConsentBanner } from '../analytics/ConsentBanner'
import { trackPageView } from '../analytics/ga'

export default function NotFound() {
  useEffect(() => {
    trackPageView(window.location.pathname)
  }, [])

  return (
    <>
      <Seo page={pages.notFound} />
      <main className="utility-page">
        <a className="skip-link" href="#utility-main">Skip to content</a>
        <section className="utility-sheet not-found-sheet" id="utility-main">
          <span className="eyebrow">36 Project</span>
          <div className="not-found-stamp" aria-label="404">404</div>
          <h1>Page not found.</h1>
          <p>The page you requested could not be found.</p>
          <nav className="utility-links" aria-label="Helpful pages">
            <a href="/#solutions">AI Solutions</a>
            <a href="/#how-we-work">How We Work</a>
            <a href="/#about">About Us</a>
            <a href="/">Back to the home page</a>
          </nav>
          <a className="key-button" href={getWhatsAppUrl()} target="_blank" rel="noreferrer">
            Book a Free Demo
            <svg aria-hidden="true" focusable="false" className="arrow-icon" viewBox="0 0 20 20"><path d="M3 10h13M10 4l6 6-6 6" /></svg>
          </a>
        </section>
        <ConsentBanner />
      </main>
    </>
  )
}
