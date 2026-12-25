import type { ShapeName } from './shapes'

export type StageKind = 'vortex' | 'shape'

export type BackgroundStage = {
  name: string
  selector: string
  kind: StageKind
  shape?: ShapeName
  anchor: { x: number; y: number }
  scale: number
  spin: number
}

export const backgroundStages: BackgroundStage[] = [
  {
    name: 'Hero',
    selector: '#top',
    kind: 'vortex',
    anchor: { x: 0, y: 0 },
    scale: 0.9,
    spin: 0,
  },
  {
    name: 'Solutions · typewriter',
    selector: '#solutions',
    kind: 'shape',
    shape: 'typewriter',
    anchor: { x: 0.55, y: 0 },
    scale: 0.8,
    spin: -0.12,
  },
  {
    name: 'Approach · 36',
    selector: '#approach',
    kind: 'shape',
    shape: 'numerals',
    anchor: { x: -0.55, y: 0 },
    scale: 0.9,
    spin: 0.08,
  },
  {
    name: 'Why us · pencil',
    selector: '#why-us',
    kind: 'shape',
    shape: 'pencil',
    anchor: { x: 0.55, y: 0 },
    scale: 0.8,
    spin: -0.1,
  },
  {
    name: 'How we work · sheets',
    selector: '#how-we-work',
    kind: 'shape',
    shape: 'sheets',
    anchor: { x: -0.55, y: 0 },
    scale: 0.85,
    spin: 0.1,
  },
  {
    name: 'About · constellation',
    selector: '#about',
    kind: 'shape',
    shape: 'constellation',
    anchor: { x: 0.55, y: 0 },
    scale: 0.8,
    spin: 0,
  },
  {
    name: 'FAQ · question',
    selector: '#faq',
    kind: 'shape',
    shape: 'question',
    anchor: { x: -0.55, y: 0 },
    scale: 0.8,
    spin: -0.05,
  },
  {
    name: 'Contact · paper plane',
    selector: '#contact',
    kind: 'shape',
    shape: 'plane',
    anchor: { x: 0.55, y: 0 },
    scale: 0.8,
    spin: -0.12,
  },
  {
    name: 'Footer · black hole',
    selector: '.site-footer',
    kind: 'vortex',
    anchor: { x: 0, y: 0 },
    scale: 0.45,
    spin: 0,
  },
]
