import { copyFile, mkdir, readFile, stat, unlink, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = new URL('../dist/', import.meta.url)
const lastmod = new Date().toISOString().slice(0, 10)
const pageSource = await readFile(
  resolve(fileURLToPath(new URL('../src/seo/pages.ts', import.meta.url))),
  'utf8',
)

const publicUrls = []
for (const block of pageSource.split(/^\s*[a-zA-Z][a-zA-Z0-9]*:\s*\{/gm).slice(1)) {
  const pathMatch = block.match(/path:\s*['"]([^'"]+)['"]/)
  const noindexMatch = block.match(/noindex:\s*true/)
  if (!pathMatch || noindexMatch) continue
  publicUrls.push(pathMatch[1])
}
if (!publicUrls.includes('/')) publicUrls.unshift('/')
const urls = [...new Set(publicUrls)].sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
const entries = urls
  .map((path) => `  <url>\n    <loc>https://www.36project.in${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join('\n')

await writeFile(
  new URL('sitemap.xml', dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
)

async function copyNamedPage(sourceName, targetDirectory) {
  const source = resolve(fileURLToPath(new URL('../dist/', import.meta.url)), sourceName)
  const target = resolve(fileURLToPath(new URL('../dist/', import.meta.url)), targetDirectory, 'index.html')
  try {
    await stat(source)
    await mkdir(dirname(target), { recursive: true })
    await copyFile(source, target)
  } catch {
    // The generated route may already use a directory layout.
  }
}

try {
  const weird404 = resolve(fileURLToPath(new URL('../dist/', import.meta.url)), '404.html.html')
  await stat(weird404)
  await copyFile(
    weird404,
    resolve(fileURLToPath(new URL('../dist/', import.meta.url)), '404.html'),
  )
  await unlink(weird404)
} catch {
  // Try the already-canonical 404 location below.
}
const namedPages = [
  ['book.html', 'book'],
  ['privacy.html', 'privacy'],
  ['thank-you.html', 'thank-you'],
  ['about.html', 'about'],
  ['solutions/ai-automation-india.html', 'solutions/ai-automation-india'],
  ['solutions/custom-crm-erp-india.html', 'solutions/custom-crm-erp-india'],
  ['guides/whatsapp-ai-chatbot-crm-india.html', 'guides/whatsapp-ai-chatbot-crm-india'],
  ['guides/custom-crm-vs-saas-indian-smbs.html', 'guides/custom-crm-vs-saas-indian-smbs'],
]

for (const [sourceName, targetDirectory] of namedPages) {
  await copyNamedPage(sourceName, targetDirectory)
  try {
    await unlink(resolve(fileURLToPath(new URL('../dist/', import.meta.url)), sourceName))
  } catch {
    // It was already removed or not generated.
  }
}
