import { readFile } from 'node:fs/promises'
import * as cheerio from 'cheerio'

const files = {
  home: 'dist/index.html',
  about: 'dist/about/index.html',
  aiAutomation: 'dist/solutions/ai-automation-india/index.html',
  customCrm: 'dist/solutions/custom-crm-erp-india/index.html',
  whatsapp: 'dist/guides/whatsapp-ai-chatbot-crm-india/index.html',
  crmVsSaas: 'dist/guides/custom-crm-vs-saas-indian-smbs/index.html',
  privacy: 'dist/privacy/index.html',
  sitemap: 'dist/sitemap.xml',
  robots: 'dist/robots.txt',
}

const issues = []
const results = []

for (const [key, path] of Object.entries(files)) {
  if (key === 'sitemap' || key === 'robots') continue
  let html
  try { html = await readFile(path, 'utf8') } catch { issues.push(`MISSING FILE: ${path}`); continue }
  const $ = cheerio.load(html)

  const title = $('title').text().trim()
  const description = $('meta[name="description"]').attr('content') || ''
  const canonical = $('link[rel="canonical"]').attr('href') || ''
  const robotsMeta = $('meta[name="robots"]').attr('content') || ''
  const h1Count = $('h1').length
  const h1Text = $('h1').first().text().replace(/<[^>]+>/g, '').trim()
  const schemas = []
  $('script[type="application/ld+json"]').each((_, el) => {
    try { schemas.push(JSON.parse($(el).html())) } catch {}
  })
  const faqPage = schemas.some(s => s['@type'] === 'FAQPage' || (s['@graph'] && s['@graph'].some(n => n['@type'] === 'FAQPage')))
  const ogImage = $('meta[property="og:image"]').attr('content') || ''
  const ogTitle = $('meta[property="og:title"]').attr('content') || ''
  const twitterCard = $('meta[name="twitter:card"]').attr('content') || ''
  const imgAlt = []
  $('img').each((_, el) => { if (!$(el).attr('alt') && $(el).attr('alt') !== '') imgAlt.push($(el).attr('src')) })
  const wordCount = $('main').text().replace(/\s+/g, ' ').trim().split(' ').length

  const schemaTypes = schemas.map(s => s['@type'] || (s['@graph'] ? '@graph:' + s['@graph'].map(n => n['@type']).join('+') : 'unknown'))

  results.push({ key, path, title, description: description.slice(0,80)+'...', canonical, robotsMeta, h1Count, h1Text: h1Text.slice(0,60), schemas: schemaTypes, faqPage, ogImage: ogImage.slice(-30), twitterCard, wordCount, imgsMissingAlt: imgAlt.length })

  if (h1Count !== 1) issues.push(`${key}: ${h1Count} H1s (expected 1)`)
  if (!canonical.startsWith('https://')) issues.push(`${key}: canonical not HTTPS`)
  if (!ogImage.startsWith('https://')) issues.push(`${key}: og:image not absolute`)
  if (imgAlt.length > 0) issues.push(`${key}: ${imgAlt.length} img(s) missing alt`)
  if (wordCount < 100 && key !== 'privacy') issues.push(`${key}: low word count (${wordCount})`)
}

// Sitemap check
try {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
  console.log('\n=== SITEMAP URLs ===')
  urls.forEach(u => console.log(' ', u))
  const badUrls = urls.filter(u => u.includes('/thank-you') || u.includes('/404'))
  if (badUrls.length) issues.push('Sitemap contains excluded pages: ' + badUrls.join(', '))
} catch { issues.push('dist/sitemap.xml missing') }

// Robots check
try {
  const robots = await readFile('dist/robots.txt', 'utf8')
  console.log('\n=== ROBOTS.TXT ===')
  console.log(robots)
  const bots = ['Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','PerplexityBot']
  bots.forEach(bot => { if (!robots.includes(bot)) issues.push(`robots.txt missing Allow for ${bot}`) })
} catch { issues.push('dist/robots.txt missing') }

console.log('\n=== PER-PAGE RESULTS ===')
results.forEach(r => {
  console.log(`\n[${r.key}] ${r.path}`)
  console.log(`  Title (${(r.title||'').length}):`, r.title)
  console.log(`  Description: ${r.description}`)
  console.log(`  Canonical: ${r.canonical}`)
  console.log(`  Robots: ${r.robotsMeta}`)
  console.log(`  H1 count: ${r.h1Count} — "${r.h1Text}"`)
  console.log(`  Word count: ${r.wordCount}`)
  console.log(`  Schemas: ${r.schemas.join(', ') || 'NONE'}`)
  console.log(`  FAQPage: ${r.faqPage}`)
  console.log(`  OG image: ...${r.ogImage}  Twitter: ${r.twitterCard}`)
  console.log(`  Imgs missing alt: ${r.imgsMissingAlt}`)
})

console.log('\n=== ISSUES ===')
if (issues.length === 0) console.log('No issues found.')
else issues.forEach(i => console.log(' ✗', i))
