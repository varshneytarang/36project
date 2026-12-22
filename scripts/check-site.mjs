import { readFile, stat } from 'node:fs/promises'
import fg from 'fast-glob'
import * as cheerio from 'cheerio'
import imageSize from 'image-size'

const errors = []
const htmlFiles = await fg(['dist/**/*.html'], { onlyFiles: true })
if (htmlFiles.length === 0) errors.push('No prerendered HTML files found')

const seenTitles = new Map()
const seenDescriptions = new Map()
const pageTable = []
const ogTags = [
  'og:type','og:site_name','og:locale','og:url','og:title','og:description',
  'og:image','og:image:width','og:image:height','og:image:alt',
]
const twitterTags = ['twitter:card','twitter:title','twitter:description','twitter:image','twitter:image:alt']

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8')
  const $ = cheerio.load(html)
  const title = $('head title').first().text().trim()
  const description = $('meta[name="description"]').attr('content')?.trim() || ''
  pageTable.push({ file, title, description })

  if (!title) errors.push(`${file}: missing title`)
  if (title && title.length > 60) errors.push(`${file}: title over 60 characters`)
  if (title && !title.endsWith(' | 36 Project')) errors.push(`${file}: title does not end with | 36 Project`)
  if (title && seenTitles.has(title)) errors.push(`${file}: duplicate title "${title}" also in ${seenTitles.get(title)}`)
  if (title) seenTitles.set(title, file)

  if (!description) errors.push(`${file}: missing description`)
  if (description && (description.length < 70 || description.length > 160)) {
    errors.push(`${file}: description length is ${description.length}, outside 70-160`)
  }
  if (description && seenDescriptions.has(description)) errors.push(`${file}: duplicate description in ${seenDescriptions.get(description)}`)
  if (description) seenDescriptions.set(description, file)

  if ($('html').attr('lang') !== 'en-IN') errors.push(`${file}: html lang is not en-IN`)
  if ($('h1').length !== 1) errors.push(`${file}: expected exactly one H1, found ${$('h1').length}`)
  if (!$('meta[name="viewport"]').length) errors.push(`${file}: missing viewport`)
  if (!$('link[rel="canonical"]').attr('href')) errors.push(`${file}: missing canonical`)

  for (const tag of ogTags) {
    if (!$(`meta[property="${tag}"]`).length) errors.push(`${file}: missing OG tag ${tag}`)
  }
  for (const tag of twitterTags) {
    if (!$(`meta[name="${tag}"]`).length) errors.push(`${file}: missing Twitter tag ${tag}`)
  }

  const ogImage = $('meta[property="og:image"]').attr('content') || ''
  if (!ogImage.startsWith('https://')) errors.push(`${file}: og:image is not absolute HTTPS`)
  if (/\.svg(?:$|[?#])/i.test(ogImage)) errors.push(`${file}: og:image is SVG`)

  $('img').each((_, element) => {
    if ($(element).attr('alt') === undefined) errors.push(`${file}: img missing alt attribute`)
  })
  $('svg').each((_, element) => {
    const $svg = $(element)
    if (!$svg.attr('aria-hidden') && !$svg.attr('aria-label') && !$svg.attr('role')) {
      errors.push(`${file}: SVG missing decorative or meaningful accessibility metadata`)
    }
  })

  $('a').each((_, element) => {
    const $a = $(element)
    const href = $a.attr('href') || ''
    const text = $a.text().trim()
    if (/^(click here|read more|here)$/i.test(text)) errors.push(`${file}: generic anchor text "${text}"`)
    if (!$a.attr('aria-label') && !text && !$a.find('img,svg').length) errors.push(`${file}: icon-only link missing label`)
    if (href.startsWith('#')) {
      if ($(href).length === 0) errors.push(`${file}: missing target ${href}`)
    }
    if (/^\/[^#]*/.test(href) && !href.startsWith('//') && !href.startsWith('/#')) {
      const path = href.split('#')[0].split('?')[0]
      const validPaths = new Set([
        '/',
        '/book',
        '/privacy',
        '/thank-you',
        '/404.html',
        '/about',
        '/solutions/ai-automation-india',
        '/solutions/custom-crm-erp-india',
        '/guides/whatsapp-ai-chatbot-crm-india',
        '/guides/custom-crm-vs-saas-indian-smbs',
      ])
      if (!validPaths.has(path)) {
        errors.push(`${file}: internal route does not exist: ${path}`)
      }
    }
  })

  const htmlLower = html.toLowerCase()
  if (htmlLower.includes('aggregaterating') ||
      htmlLower.includes('lorem') || htmlLower.includes('[client name]')) {
    errors.push(`${file}: prohibited placeholder or structured-review/FAQ text found`)
  }
  if (html.includes('http://') && !html.includes('sitemap.org')) {
    errors.push(`${file}: found http:// reference`)
  }
}

try {
  const og = await stat('dist/og-card.png')
  if (!og.isFile()) errors.push('dist/og-card.png is missing')
  const ogBuffer = await readFile('dist/og-card.png')
  const dimensions = imageSize(ogBuffer)
  if (dimensions.width !== 1200 || dimensions.height !== 630) {
    errors.push(`og-card.png is ${dimensions.width}x${dimensions.height}, not 1200x630`)
  }
} catch {
  errors.push('dist/og-card.png is missing')
}

try {
  const robots = await readFile('dist/robots.txt', 'utf8')
  if (/Disallow:\s*\//i.test(robots)) errors.push('robots.txt contains Disallow: /')
  if (!/Sitemap:\s*https:\/\/www\.36project\.in\/sitemap\.xml/i.test(robots)) {
    errors.push('robots.txt missing Sitemap line')
  }
} catch {
  errors.push('dist/robots.txt is missing')
}

try {
  await stat('dist/404.html')
} catch {
  errors.push('dist/404.html is missing')
}

try {
  await stat('dist/thank-you/index.html')
  const thankHtml = await readFile('dist/thank-you/index.html', 'utf8')
  if (!/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(thankHtml)) {
    errors.push('thank-you page is missing noindex')
  }
} catch {
  errors.push('dist/thank-you/index.html is missing')
}

try {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  if (!sitemap.includes('https://www.36project.in/')) errors.push('Sitemap missing home URL')
  if (!sitemap.includes('https://www.36project.in/privacy')) errors.push('Sitemap missing privacy URL')
  if (!sitemap.includes('https://www.36project.in/book')) errors.push('Sitemap missing /book URL')
  if (sitemap.includes('/404') || sitemap.includes('/thank-you')) errors.push('Sitemap includes excluded page')
} catch {
  errors.push('dist/sitemap.xml is missing')
}

if (errors.length) {
  console.error(`\nSite check failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`)
  errors.forEach((error) => console.error(`- ${error}`))
  process.exit(1)
}

console.log(`Site check passed: ${htmlFiles.length} HTML file(s), sitemap, robots, 404 and OG image verified.`)
console.log('\nPublic page metadata:')
console.log('| Page | Title | Description |')
console.log('|---|---|---|')
pageTable
  .filter(({ file }) => !file.includes('404') && !file.includes('thank-you'))
  .forEach(({ file, title, description }) => {
    const normalized = file.replace(/\\/g, '/')
    const page = normalized.includes('privacy')
      ? '/privacy'
      : normalized.includes('book')
        ? '/book'
        : normalized.includes('about')
          ? '/about'
        : normalized.includes('ai-automation-india')
          ? '/solutions/ai-automation-india'
          : normalized.includes('custom-crm-erp-india')
            ? '/solutions/custom-crm-erp-india'
            : normalized.includes('whatsapp-ai-chatbot-crm-india')
              ? '/guides/whatsapp-ai-chatbot-crm-india'
              : normalized.includes('custom-crm-vs-saas-indian-smbs')
                ? '/guides/custom-crm-vs-saas-indian-smbs'
                : '/'
    console.log(`| ${page} | ${title.replace(/\|/g, '\\|')} | ${description.replace(/\|/g, '\\|')} |`)
  })
