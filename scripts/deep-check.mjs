import { readFile } from 'node:fs/promises'
import * as cheerio from 'cheerio'

const html = await readFile('dist/index.html', 'utf8')
const $ = cheerio.load(html)

console.log('=== JSON-LD SCHEMA DEEP CHECK ===')
$('script[type="application/ld+json"]').each((i, el) => {
  const schema = JSON.parse($(el).html())
  if (schema['@graph']) {
    schema['@graph'].forEach(node => {
      console.log('Node @type:', node['@type'])
      if (node['@type'] === 'ProfessionalService') {
        console.log('  address count:', Array.isArray(node.address) ? node.address.length : 'missing')
        console.log('  telephone:', node.telephone || 'missing')
        console.log('  email:', node.email || 'missing')
        console.log('  areaServed:', JSON.stringify(node.areaServed))
        if (Array.isArray(node.address)) {
          node.address.forEach((a, idx) => {
            console.log(`  address[${idx}]:`, a.streetAddress, a.addressLocality, a.postalCode)
          })
        }
      }
      if (node['@type'] === 'Organization') {
        console.log('  legalName:', node.legalName || 'missing')
        console.log('  telephone:', node.telephone || 'missing')
        console.log('  email:', node.email || 'missing')
      }
      if (node['@type'] === 'WebSite') {
        console.log('  name:', node.name)
        console.log('  inLanguage:', node.inLanguage || 'missing')
      }
      if (node['@type'] === 'BreadcrumbList') {
        console.log('  items:', node.itemListElement?.length)
      }
    })
  } else {
    console.log('Schema @type:', schema['@type'])
  }
})

console.log('\n=== FAQ STRUCTURE CHECK ===')
console.log('details elements in HTML:', $('details').length)
console.log('.faq-question elements:', $('.faq-question').length)
$('details summary h3').each((i, el) => {
  console.log('FAQ Q', i+1, ':', $(el).text().slice(0, 60))
})

console.log('\n=== FOOTER HEADING TAGS ===')
$('footer').find('h1,h2,h3,h4').each((i, el) => {
  console.log('footer ' + el.tagName + ':', $(el).text().slice(0,50))
})
$('footer .footer-heading').each((i, el) => {
  console.log('footer-heading tag:', el.tagName, '—', $(el).text().slice(0,40))
})

console.log('\n=== HERO IMAGE ATTRIBUTES ===')
$('img.hero-campus-image').each((i, el) => {
  console.log('src:', $(el).attr('src'))
  console.log('width:', $(el).attr('width'))
  console.log('height:', $(el).attr('height'))
  console.log('alt:', $(el).attr('alt'))
  console.log('decoding:', $(el).attr('decoding'))
})

console.log('\n=== CANONICAL FORMAT ===')
console.log('home canonical:', $('link[rel="canonical"]').attr('href'))

console.log('\n=== REDIRECT RULES ===')
const vercel = JSON.parse(await readFile('vercel.json', 'utf8'))
vercel.redirects.forEach((r, i) => {
  console.log(`Rule ${i+1}: ${JSON.stringify(r.has?.map(h => h.type + ':' + (h.value || h.key)))} -> ${r.destination}`)
})

console.log('\n=== INTERNAL LINKS FROM HOME TO CONTENT PAGES ===')
const contentPaths = ['/solutions/ai-automation-india', '/solutions/custom-crm-erp-india', '/guides/whatsapp-ai-chatbot-crm-india', '/guides/custom-crm-vs-saas-indian-smbs', '/about']
contentPaths.forEach(path => {
  const links = $(`a[href="${path}"], a[href^="${path}"]`)
  console.log(path, '— internal links from home:', links.length)
  links.each((i, el) => { console.log('  anchor text:', $(el).text().trim().slice(0,50)) })
})

console.log('\n=== OG IMAGE ===')
console.log($('meta[property="og:image"]').attr('content'))
console.log($('meta[property="og:image:alt"]').attr('content'))

console.log('\n=== CONTENT PAGE - about ===')
const aboutHtml = await readFile('dist/about/index.html', 'utf8')
const $a = cheerio.load(aboutHtml)
const aboutSchemas = []
$a('script[type="application/ld+json"]').each((i, el) => {
  try { aboutSchemas.push(JSON.parse($a(el).html())) } catch {}
})
aboutSchemas.forEach(s => {
  if (s['@graph']) {
    s['@graph'].forEach(n => {
      console.log('about schema @type:', n['@type'])
      if (n['@type'] === 'Organization') {
        console.log('  telephone:', n.telephone || 'missing', 'email:', n.email || 'missing')
      }
    })
  }
})

console.log('\n=== ARTICLE PAGE - ai-automation-india ===')
const aiHtml = await readFile('dist/solutions/ai-automation-india/index.html', 'utf8')
const $ai = cheerio.load(aiHtml)
$ai('script[type="application/ld+json"]').each((i, el) => {
  try {
    const s = JSON.parse($ai(el).html())
    if (s['@graph']) {
      s['@graph'].forEach(n => {
        console.log('  ai-automation schema @type:', n['@type'])
        if (n['@type'] === 'Article') {
          console.log('  datePublished:', n.datePublished, 'dateModified:', n.dateModified)
          console.log('  author:', n.author?.name)
        }
      })
    }
  } catch {}
})
