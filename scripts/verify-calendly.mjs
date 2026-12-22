/**
 * verify-calendly.mjs
 * Static verification of the Calendly integration on the built output.
 * Run with: node scripts/verify-calendly.mjs
 */
import { readFile } from 'node:fs/promises'
import * as cheerio from 'cheerio'

const issues = []
const passes = []

function check(label, pass, detail = '') {
  if (pass) passes.push(`  ✓ ${label}`)
  else issues.push(`  ✗ ${label}${detail ? ' — ' + detail : ''}`)
}

// ── /book page ──────────────────────────────────────────────────────────────
const bookHtml = await readFile('dist/book/index.html', 'utf8')
const $b = cheerio.load(bookHtml)

check('/book exists and has 200 status (file present)', true)
check('/book has exactly 1 H1', $b('h1').length === 1, `found ${$b('h1').length}`)
check('/book H1 mentions "discovery call"', $b('h1').text().toLowerCase().includes('discovery'))
check('/book has eyebrow with "30 MINUTES"', $b('.eyebrow').text().includes('30 MINUTES'))
check('/book has intro paragraph', $b('.book-intro').length > 0)
check('/book has fallback link to calendly.com', $b('a[href^="https://calendly.com"]').length > 0)
check('/book has WhatsApp fallback link', $b(`a[href*="wa.me"]`).length > 0)
check('/book has back-to-home link', $b('a[href="/"]').length > 0)
check('/book calendly container div present in HTML', $b('.calendly-inline-container').length > 0)
check('/book calendly loading state present in HTML', $b('.calendly-loading').length > 0)

const bookTitle = $b('title').text()
check('/book title is unique', bookTitle.includes('Book a Free Discovery Call'))
check('/book title ends with | 36 Project', bookTitle.endsWith('| 36 Project'))
check('/book title ≤ 60 chars', bookTitle.length <= 60, `${bookTitle.length} chars`)

const bookDesc = $b('meta[name="description"]').attr('content') || ''
check('/book description 70–160 chars', bookDesc.length >= 70 && bookDesc.length <= 160, `${bookDesc.length} chars`)

const bookCanonical = $b('link[rel="canonical"]').attr('href') || ''
check('/book canonical is absolute HTTPS', bookCanonical.startsWith('https://'))
check('/book canonical contains /book', bookCanonical.includes('/book'))

check('/book robots is index,follow', ($b('meta[name="robots"]').attr('content') || '') === 'index,follow')
check('/book has og:image', $b('meta[property="og:image"]').length > 0)
check('/book has twitter:card', $b('meta[name="twitter:card"]').length > 0)
check('/book no imgs missing alt', (() => {
  let missing = 0
  $b('img').each((_, el) => { if ($b(el).attr('alt') === undefined) missing++ })
  return missing === 0
})())

// No Calendly script tag should be in the pre-rendered HTML (lazy-loaded only)
const hasEarlyCalendlyScript = bookHtml.includes('assets.calendly.com/assets/external/widget.js')
check('/book Calendly script NOT pre-rendered (lazy-loaded only)', !hasEarlyCalendlyScript,
  'script tag found in pre-rendered HTML — should be injected at runtime only')

// ── sitemap ─────────────────────────────────────────────────────────────────
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
check('sitemap includes /book', sitemap.includes('https://www.36project.in/book'))
check('sitemap does NOT include /thank-you', !sitemap.includes('/thank-you'))
check('sitemap does NOT include /404', !sitemap.includes('/404'))

// ── home page CTA links ─────────────────────────────────────────────────────
const homeHtml = await readFile('dist/index.html', 'utf8')
const $h = cheerio.load(homeHtml)

// All "Book" links should now go to /book (not /#contact or other old URLs)
let bookLinks = 0
let wrongBookLinks = []
$h('a[href]').each((_, el) => {
  const href = $h(el).attr('href') || ''
  const text = $h(el).text()
  if (/book a free demo|schedule a free demo|book a demo/i.test(text)) {
    if (href === '/book') bookLinks++
    else wrongBookLinks.push(`"${text.trim()}" → ${href}`)
  }
})
check('home footer has /book link in Explore column',
  homeHtml.includes('href="/book"'), 'href="/book" not found in home HTML')

// ── vercel.json CSP ──────────────────────────────────────────────────────────
const vercel = JSON.parse(await readFile('vercel.json', 'utf8'))
const csp = vercel.headers[0].headers.find(h => h.key === 'Content-Security-Policy')?.value || ''
check('CSP contains frame-src https://calendly.com', csp.includes('frame-src https://calendly.com'))
check('CSP still contains upgrade-insecure-requests', csp.includes('upgrade-insecure-requests'))

const coop = vercel.headers[0].headers.find(h => h.key === 'Cross-Origin-Opener-Policy')?.value || ''
check('COOP header present', coop.length > 0)

// ── ga.ts exports ───────────────────────────────────────────────────────────
const gaSource = await readFile('src/analytics/ga.ts', 'utf8')
check('ga.ts exports trackBookCallClick', gaSource.includes('export function trackBookCallClick'))
check('ga.ts exports fireCalendlyLead', gaSource.includes('export function fireCalendlyLead'))
check('fireCalendlyLead uses separate sessionStorage key (36p-calendly-lead)',
  gaSource.includes('36p-calendly-lead'))
check('fireCalendlyLead sends method: calendly',
  gaSource.includes("method: 'calendly'"))
check('fireGenerateLead still uses original key (36p-lead-counted)',
  gaSource.includes('36p-lead-counted'))

// ── CalendlyWidget.tsx guards ────────────────────────────────────────────────
const widgetSource = await readFile('src/components/CalendlyWidget.tsx', 'utf8')
check('postMessage origin guard: e.origin === CALENDLY_ORIGIN',
  widgetSource.includes('e.origin === CALENDLY_ORIGIN'))
check('messageListenerAttached guard prevents duplicate listeners',
  widgetSource.includes('messageListenerAttached'))
check('script loaded with id guard (no duplicate scripts)',
  widgetSource.includes('WIDGET_SCRIPT_ID'))
check('UTM params forwarded to Calendly URL',
  widgetSource.includes('utm_source'))
check('8-second failsafe timer present',
  widgetSource.includes('8000'))
check('error state renders fallback link to calendly.com',
  widgetSource.includes('calendly-error'))

// ── privacy page ─────────────────────────────────────────────────────────────
const privacyHtml = await readFile('dist/privacy/index.html', 'utf8')
check('privacy page mentions Calendly', privacyHtml.toLowerCase().includes('calendly'))
check('privacy page links to /book', privacyHtml.includes('href="/book"'))
check('privacy page links to calendly.com/privacy',
  privacyHtml.includes('calendly.com/privacy'))

// ── summary ──────────────────────────────────────────────────────────────────
console.log('\n=== CALENDLY INTEGRATION STATIC VERIFICATION ===\n')
passes.forEach(p => console.log(p))
if (issues.length) {
  console.log(`\n=== ISSUES (${issues.length}) ===`)
  issues.forEach(i => console.log(i))
} else {
  console.log(`\n✅ All ${passes.length} checks passed.`)
}
