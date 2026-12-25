import { getTypewriterKeys, typewriterPaths } from '../illustrations/typewriterPaths'

export type ShapeName =
  | 'typewriter'
  | 'numerals'
  | 'pencil'
  | 'sheets'
  | 'constellation'
  | 'question'
  | 'plane'

export type WorldSize = { w: number; h: number; depth: number }
export type ShapeDrawer = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) => void

const TYPEWRITER_FALLBACK = (context: CanvasRenderingContext2D) => {
  const strokeRoundRect = (
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ) => {
    roundedRect(context, x, y, width, height, radius)
    context.stroke()
  }

  context.lineWidth = 10
  strokeRoundRect(70, 90, 340, 46, 23)
  context.strokeRect(130, 20, 220, 110)
  strokeRoundRect(40, 150, 400, 170, 28)
  context.fillStyle = '#000'
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      context.beginPath()
      context.arc(85 + column * 42 + (row % 2) * 21, 190 + row * 40, 14, 0, Math.PI * 2)
      context.fill()
    }
  }
  strokeRoundRect(150, 295, 180, 18, 9)
  for (const [x, y] of [[50, 110], [430, 110]]) {
    context.beginPath()
    context.arc(x, y, 16, 0, Math.PI * 2)
    context.fill()
  }
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  if (typeof context.roundRect === 'function') {
    context.beginPath()
    context.roundRect(x, y, width, height, radius)
    return
  }
  context.beginPath()
  context.moveTo(x + radius, y)
  context.lineTo(x + width - radius, y)
  context.quadraticCurveTo(x + width, y, x + width, y + radius)
  context.lineTo(x + width, y + height - radius)
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  context.lineTo(x + radius, y + height)
  context.quadraticCurveTo(x, y + height, x, y + height - radius)
  context.lineTo(x, y + radius)
  context.quadraticCurveTo(x, y, x + radius, y)
  context.closePath()
}

function drawTypewriter(context: CanvasRenderingContext2D, width: number, height: number) {
  if (typeof Path2D === 'undefined') {
    TYPEWRITER_FALLBACK(context)
    return
  }

  context.save()
  context.scale(width / 300, height / 180)
  context.lineWidth = 7
  typewriterPaths.slice(0, 10).forEach((data) => context.stroke(new Path2D(data)))
  context.fillStyle = '#000'
  context.strokeStyle = '#000'
  context.lineWidth = 2.5
  getTypewriterKeys().forEach(({ cx, cy, r }) => {
    context.beginPath()
    context.arc(cx, cy, r, 0, Math.PI * 2)
    context.fill()
    context.stroke()
  })
  context.lineWidth = 7
  context.stroke(new Path2D(typewriterPaths[10]))
  context.restore()
}

function drawNumerals(context: CanvasRenderingContext2D, width: number, height: number) {
  context.font = '360px "Special Elite", monospace'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('36', width / 2, height / 2)
}

function drawPencil(context: CanvasRenderingContext2D) {
  context.lineWidth = 10
  context.strokeRect(90, 50, 240, 340)
  for (let index = 0; index < 7; index += 1) {
    const y = 130 + 40 * index
    context.beginPath()
    context.moveTo(120, y)
    context.lineTo(300, y)
    context.stroke()
  }
  context.beginPath()
  context.moveTo(150, 60)
  context.lineTo(150, 380)
  context.stroke()
  context.save()
  context.translate(350, 320)
  context.rotate((-35 * Math.PI) / 180)
  context.strokeRect(-14, -120, 28, 190)
  context.beginPath()
  context.moveTo(-14, 70)
  context.lineTo(14, 70)
  context.lineTo(0, 118)
  context.closePath()
  context.fill()
  context.fillRect(-14, -120, 28, 22)
  context.restore()
}

function drawSheets(context: CanvasRenderingContext2D) {
  context.lineWidth = 10
  const sheets = [
    [110, 190],
    [146, 168],
    [182, 146],
    [218, 124],
  ]
  sheets.forEach(([x, y]) => {
    context.beginPath()
    context.roundRect(x, y, 200, 270, 14)
    context.stroke()
  })
  for (let index = 0; index < 3; index += 1) {
    context.beginPath()
    context.moveTo(245, 210 + index * 40)
    context.lineTo(380, 210 + index * 40)
    context.stroke()
  }
}

function drawConstellation(context: CanvasRenderingContext2D) {
  context.lineWidth = 7
  const nodes = [
    [110, 310],
    [250, 170],
    [390, 290],
  ]
  context.beginPath()
  context.moveTo(nodes[0][0], nodes[0][1])
  context.lineTo(nodes[1][0], nodes[1][1])
  context.lineTo(nodes[2][0], nodes[2][1])
  context.stroke()
  nodes.forEach(([x, y]) => {
    context.beginPath()
    context.arc(x, y, 56, 0, Math.PI * 2)
    context.stroke()
    context.beginPath()
    context.arc(x, y, 34, 0, Math.PI * 2)
    context.fill()
  })
  for (let index = 0; index < 28; index += 1) {
    const x = (index * 127 + 37) % 480
    const y = (index * 191 + 61) % 480
    context.beginPath()
    context.arc(x, y, 4, 0, Math.PI * 2)
    context.fill()
  }
}

function drawQuestion(context: CanvasRenderingContext2D, width: number, height: number) {
  context.font = '440px "Special Elite", monospace'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('?', width / 2, height / 2)
}

function drawPlane(context: CanvasRenderingContext2D) {
  context.lineWidth = 10
  context.beginPath()
  context.moveTo(40, 230)
  context.lineTo(440, 60)
  context.lineTo(300, 420)
  context.lineTo(230, 290)
  context.closePath()
  context.stroke()
  context.beginPath()
  context.moveTo(230, 290)
  context.lineTo(440, 60)
  context.stroke()
}

export const shapeDrawers: Record<ShapeName, ShapeDrawer> = {
  typewriter: drawTypewriter,
  numerals: drawNumerals,
  pencil: drawPencil,
  sheets: drawSheets,
  constellation: drawConstellation,
  question: drawQuestion,
  plane: drawPlane,
}

export function sampleShape(
  draw: ShapeDrawer,
  count: number,
  world: WorldSize = { w: 8, h: 8, depth: 0.8 },
): Float32Array {
  const width = 480
  const height = 480
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Could not create the particle shape sampling canvas')

  context.fillStyle = '#000'
  context.strokeStyle = '#000'
  context.lineJoin = 'round'
  context.lineCap = 'round'
  draw(context, width, height)

  const pixels = context.getImageData(0, 0, width, height).data
  const lit: number[] = []
  for (let index = 3; index < pixels.length; index += 4) {
    if (pixels[index] > 128) lit.push((index - 3) >> 2)
  }
  if (lit.length === 0) throw new Error('Particle shape did not produce any visible pixels')

  const output = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const pixel = lit[(Math.random() * lit.length) | 0]
    const x = (pixel % width) + Math.random()
    const y = ((pixel / width) | 0) + Math.random()
    output[index * 3] = (x / width - 0.5) * world.w
    output[index * 3 + 1] = -(y / height - 0.5) * world.h
    output[index * 3 + 2] = (Math.random() - 0.5) * world.depth
  }
  return output
}
