import { Head } from 'vite-react-ssg'
import { site } from '../content/site'
import { faqs } from '../components/Faq'
import type { PageSeo } from './pages'

export function Seo({ page }: { page: PageSeo }) {
  const url = `https://www.36project.in${page.path === '/' ? '' : page.path}`
  const image = page.ogImage
    ? new URL(page.ogImage, site.url).href
    : `${site.url}/og-card.png`
  const pageTitle = page.path === '/' ? site.name : page.title.replace(/ \| 36 Project$/, '')
  const breadcrumbList = !page.noindex
    ? {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${site.url}/`,
          },
          ...(page.path !== '/'
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: pageTitle,
                  item: url,
                },
              ]
            : []),
        ],
      }
    : null

  const isArticle = page.path.startsWith('/solutions/') || page.path.startsWith('/guides/')
  const isAbout = page.path === '/about'

  const sameAs = site.social.map((s) => s.href)

  const jsonLd =
    page.path === '/'
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${site.url}/#organization`,
              name: site.name,
              legalName: '36project',
              url: site.url,
              logo: `${site.url}/favicon.svg`,
              email: site.config.email,
              telephone: site.config.phone,
              areaServed: [{ '@type': 'Country', name: 'India' }],
              sameAs,
            },
            {
              '@type': 'WebSite',
              '@id': `${site.url}/#website`,
              url: site.url,
              name: site.name,
              publisher: { '@id': `${site.url}/#organization` },
              inLanguage: 'en-IN',
            },
            {
              '@type': 'ProfessionalService',
              '@id': `${site.url}/#service`,
              name: site.name,
              url: site.url,
              description: site.description,
              email: site.config.email,
              telephone: site.config.phone,
              areaServed: [{ '@type': 'Country', name: 'India' }],
              sameAs,
              address: site.config.locations.map((loc) => ({
                '@type': 'PostalAddress',
                streetAddress: loc.streetAddress,
                addressLocality: loc.addressLocality,
                addressRegion: loc.addressRegion,
                postalCode: loc.postalCode,
                addressCountry: 'IN',
              })),
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            },
            ...(breadcrumbList ? [breadcrumbList] : []),
          ],
        }
      : isArticle
        ? {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Article',
                headline: pageTitle,
                description: page.description,
                url,
                inLanguage: 'en-IN',
                datePublished: '2026-12-23',
                dateModified: '2026-12-23',
                author: {
                  '@type': 'Organization',
                  name: '36project',
                  url: site.url,
                },
                publisher: {
                  '@type': 'Organization',
                  name: '36project',
                  url: site.url,
                },
              },
              ...(breadcrumbList ? [breadcrumbList] : []),
            ],
          }
        : isAbout
          ? {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'AboutPage',
                  name: pageTitle,
                  description: page.description,
                  url,
                  inLanguage: 'en-IN',
                  mainEntity: {
                    '@type': 'Organization',
                    '@id': `${site.url}/#organization`,
                    name: site.name,
                    legalName: '36project',
                    url: site.url,
                    email: site.config.email,
                    telephone: site.config.phone,
                    sameAs,
                  },
                },
                {
                  '@type': 'Organization',
                  '@id': `${site.url}/#organization`,
                  name: site.name,
                  legalName: '36project',
                  url: site.url,
                  logo: `${site.url}/favicon.svg`,
                  email: site.config.email,
                  telephone: site.config.phone,
                  areaServed: [{ '@type': 'Country', name: 'India' }],
                  sameAs,
                  address: site.config.locations.map((loc) => ({
                    '@type': 'PostalAddress',
                    streetAddress: loc.streetAddress,
                    addressLocality: loc.addressLocality,
                    addressRegion: loc.addressRegion,
                    postalCode: loc.postalCode,
                    addressCountry: 'IN',
                  })),
                },
                ...(breadcrumbList ? [breadcrumbList] : []),
              ],
            }
          : breadcrumbList
            ? {
                '@context': 'https://schema.org',
                '@graph': [breadcrumbList],
              }
            : null

  return (
    <Head>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      {page.noindex && <meta name="robots" content="noindex,follow" />}
      {!page.noindex && <meta name="robots" content="index,follow" />}
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Black-and-white 36 Project card describing its AI-first tech and automation studio." />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={page.title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content="Black-and-white 36 Project card describing its AI-first tech and automation studio." />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Head>
  )
}
