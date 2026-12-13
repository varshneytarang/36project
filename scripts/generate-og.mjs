import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { Resvg } from '@resvg/resvg-js'

const publicImage = new URL('../public/og-card-placeholder.png', import.meta.url)
const distImage = new URL('../dist/og-card-placeholder.png', import.meta.url)
await mkdir(new URL('../dist/', import.meta.url), { recursive: true })

try {
  await stat(publicImage)
} catch {
  const svg = await readFile(new URL('../public/og-card.svg', import.meta.url), 'utf8')
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: { loadSystemFonts: true },
  })
  await writeFile(publicImage, resvg.render().asPng())
}

await copyFile(publicImage, distImage)
