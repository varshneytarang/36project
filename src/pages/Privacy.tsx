import { useEffect } from 'react'
import { Seo } from '../seo/Seo'
import { pages } from '../seo/pages'
import { site } from '../content/site'
import { ConsentBanner } from '../analytics/ConsentBanner'
import { trackPageView } from '../analytics/ga'

export default function Privacy() {
  useEffect(() => {
    trackPageView(window.location.pathname)
  }, [])

  return (
    <>
      <Seo page={pages.privacy} />
      <main className="utility-page privacy-page">
        <a className="skip-link" href="#privacy-content">Skip to content</a>
        <article className="privacy-sheet" id="privacy-content">
          <span className="eyebrow">Privacy Policy</span>
          <h1>Privacy Policy</h1>
          <p className="privacy-updated">Last updated: 23 December 2026</p>

          <h2>Who we are</h2>
          <p>
            36 Project (legal entity: 36project) is an AI-first technology and automation studio
            incubated at IIIT Naya Raipur. Contact us at{' '}
            <a href={`mailto:${site.config.email}`}>{site.config.email}</a>. Main office: Plot
            No. 7, near Purkhoti Muktangan, Sector 24, Atal Nagar-Nava Raipur, Uparwara,
            Chhattisgarh 493661.
          </p>

          <h2>Information submitted in a demo request</h2>
          <p>
            The demo request forms ask for your name, WhatsApp number, business type and an
            optional description of what is getting in the way. We use the details to respond to
            your request. The form also includes a hidden spam-check field and a submission timing
            value; these are checked by the server and are not included in the lead message.
          </p>

          <h2>Server and website information</h2>
          <p>
            The form endpoint uses the visitor IP address supplied by the hosting platform for a
            temporary in-memory rate limit. Vercel may also process request information in its
            hosting and service logs. This site stores its consent choice and key-sound preference
            in browser local storage, and its intro and lead-counting markers in session storage.
            The site code does not directly set browser cookies.
          </p>

          <h2>Analytics</h2>
          <p>
            The site is configured for Google Analytics 4 using measurement ID{' '}
            {site.config.gaMeasurementId}. Analytics records page views, WhatsApp link clicks and
            a lead event after a successful form submission. Visitors in the EU, EEA, UK and
            Switzerland are asked for consent before Google Analytics is loaded. In other regions,
            analytics is enabled by default. When analytics is active, Google may store cookies
            such as <code>_ga</code> and <code>_ga_CEBS45179H</code>.
          </p>

          <h2>Service providers and external links</h2>
          <p>
            Demo request delivery can be configured through Resend, Web3Forms or Formspree; the
            deployment uses whichever provider its environment settings select. Confirm the
            active provider before publishing this template. If none is configured, the API
            cannot deliver the request and the demo dialog offers the existing WhatsApp route.
            Cloudflare Turnstile is optional
            anti-spam code and is not active unless the site and server keys are configured.
            WhatsApp receives information you choose to send when you follow a WhatsApp link and
            continue the conversation. These services handle information under their own terms.
            Site fonts are self-hosted through Fontsource; the page does not request fonts from
            Google Fonts.
          </p>

          <h2>Booking calls via Calendly</h2>
          <p>
            The <a href="/book">booking page</a> embeds a scheduling widget provided by Calendly
            (Calendly LLC, 271 17th St NW, Atlanta, GA 30363, USA). When you book a call, Calendly
            collects the information you enter — typically your name, email address and any
            answers to pre-booking questions — to create a calendar event and send confirmation
            emails. Calendly may also set cookies and collect device information as described in
            its own{' '}
            <a href="https://calendly.com/privacy" target="_blank" rel="noreferrer">
              privacy policy
            </a>.
          </p>
          <p>
            36 Project receives the booking details Calendly forwards and uses them to prepare for
            and conduct the discovery call. We retain that information for 24 months after our
            last contact with you. Calendly displays its own cookie notice inside the booking
            widget. To exercise rights over information held by Calendly, contact Calendly
            directly at{' '}
            <a href="https://calendly.com/privacy" target="_blank" rel="noreferrer">
              calendly.com/privacy
            </a>.
          </p>

          <h2>Retention and your requests</h2>
          <p>
            We retain demo request details for 24 months after our last contact with you, unless
            a longer period is required by law or you request earlier deletion. To ask about
            information you submitted, or to request access, correction or deletion, email{' '}
            <a href={`mailto:${site.config.email}`}>{site.config.email}</a>. You can change an
            analytics consent choice from the Cookie settings link in the footer.
          </p>

          <h2>Changes</h2>
          <p>
            The owner should update this page when the site’s forms, analytics, providers or
            storage behavior changes. The date at the top indicates the last policy review.
          </p>
          <nav className="utility-links" aria-label="Site navigation">
            <a href="/">Back to the home page</a>
            <a href="/#solutions">AI Solutions</a>
            <a href="/#how-we-work">How We Work</a>
            <a href="/#about">About Us</a>
          </nav>
        </article>
        <ConsentBanner />
      </main>
    </>
  )
}
