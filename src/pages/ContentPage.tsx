import { useEffect } from 'react'
import { Seo } from '../seo/Seo'
import { pages, type PageSeo } from '../seo/pages'
import { contentPages } from '../content/articles'
import { getWhatsAppUrl } from '../content/site'
import { ConsentBanner } from '../analytics/ConsentBanner'
import { trackPageView } from '../analytics/ga'

export default function ContentPage({ pageKey }: { pageKey: keyof typeof pages }) {
  const seoPage: PageSeo = pages[pageKey]
  const data = contentPages[seoPage.path]

  useEffect(() => {
    trackPageView(window.location.pathname)
  }, [seoPage.path])

  if (!data) return null

  return (
    <>
      <Seo page={seoPage} />
      <main className="utility-page privacy-page">
        <a className="skip-link" href="#article-content">Skip to content</a>
        <article className="privacy-sheet" id="article-content">
          <span className="eyebrow">{data.eyebrow}</span>
          <h1>{data.title}</h1>
          <p className="privacy-updated">Last updated: {data.updated}</p>
          <p><strong>{data.bluf}</strong></p>

          {data.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
              {section.table && (
                <div style={{ overflowX: 'auto', margin: '1.25rem 0' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
                    <thead>
                      <tr>
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            style={{
                              textAlign: 'left',
                              padding: '0.6rem 0.75rem',
                              borderBottom: '1.5px solid var(--ink)',
                            }}
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell) => (
                            <td
                              key={cell}
                              style={{
                                padding: '0.6rem 0.75rem',
                                borderBottom: '1px solid var(--hairline)',
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}

          <div className="utility-actions" style={{ marginTop: '2rem' }}>
            <a className="key-button" href="/#contact">
              Book a Free Demo
              <svg aria-hidden="true" focusable="false" className="arrow-icon" viewBox="0 0 20 20"><path d="M3 10h13M10 4l6 6-6 6" /></svg>
            </a>
            <a className="key-button key-button--secondary" href={getWhatsAppUrl()} target="_blank" rel="noreferrer">
              WhatsApp Us
              <svg aria-hidden="true" focusable="false" className="arrow-icon" viewBox="0 0 20 20"><path d="M3 10h13M10 4l6 6-6 6" /></svg>
            </a>
          </div>

          <nav className="utility-links" aria-label="Related pages">
            <a href="/">Home</a>
            {data.relatedLinks.map((link) => (
              <a key={link.href} href={link.href}>{link.label}</a>
            ))}
          </nav>
        </article>
        <ConsentBanner />
      </main>
    </>
  )
}
