import { Head } from 'vite-react-ssg'
import { site } from '../content/site'
import type { PageSeo } from './pages'

export function Seo({ page }: { page: PageSeo }) {
  const url = `https://www.36project.in${page.path === '/' ? '' : page.path}`
  const image = page.ogImage
    ? new URL(page.ogImage, site.url).href
    : `${site.url}/og-card-placeholder.png`
  const jsonLd = page.path === '/' ? {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: site.url,
    description: site.description,
    areaServed: [{ '@type': 'Country', name: 'India' }],
    ...(site.config.email ? { email: site.config.email } : {}),
    ...(site.config.phone ? { telephone: site.config.phone } : {}),
  } : null

  return (
    <>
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
      </Head>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </>
  )
}
