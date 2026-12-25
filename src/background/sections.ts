import { ScrollTrigger } from '../lib/gsap'
import { site } from '../content/site'
import { backgroundStages } from './stages'

export type SectionMeasurement = {
  centers: number[]
  ink: Array<{ top: number; bottom: number }>
  unavailable: string[]
}

function nearestPinnedWrapper(section: HTMLElement) {
  return section.closest<HTMLElement>('.pin-spacer') ?? section
}

export function measureSections(): SectionMeasurement {
  const scrollY = window.scrollY
  const sections = backgroundStages.map((stage) => {
    const element = document.querySelector<HTMLElement>(stage.selector)
    if (!element) return null
    const target = nearestPinnedWrapper(element)
    const rect = target.getBoundingClientRect()
    return { stage, element, rect, top: rect.top + scrollY, bottom: rect.bottom + scrollY }
  })

  const valid = sections.filter(
    (section): section is NonNullable<typeof section> => section !== null,
  )
  const centers = valid.map((section) => (section.top + section.bottom) * 0.5)
  const ink = valid
    .filter((section) => site.sectionTones[section.stage.selector as keyof typeof site.sectionTones] === 'ink')
    .map(({ top, bottom }) => ({ top, bottom }))
    .slice(0, 4)

  return {
    centers,
    ink,
    unavailable: sections
      .map((section, index) => (section ? null : backgroundStages[index].selector))
      .filter((selector): selector is string => selector !== null),
  }
}

export function progress(scrollY: number, viewportHeight: number, centers: number[]) {
  if (centers.length < 2) return 0
  const position = scrollY + viewportHeight * 0.5
  const last = centers.length - 1
  if (position <= centers[0]) return 0
  if (position >= centers[last]) return last
  let index = 0
  while (position > centers[index + 1]) index += 1
  const distance = centers[index + 1] - centers[index]
  return distance > 0 ? index + (position - centers[index]) / distance : index
}

export function subscribeToMeasurements(callback: () => void) {
  let debounce = 0
  let active = true
  const measure = () => {
    window.clearTimeout(debounce)
    debounce = window.setTimeout(callback, 80)
  }
  const refresh = () => {
    if (active) callback()
  }
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  ScrollTrigger.addEventListener('refresh', refresh)
  window.addEventListener('resize', measure, { passive: true })
  window.addEventListener('load', refresh, { once: true, passive: true })
  void document.fonts.ready.then(refresh, (error) => {
    console.warn('Particle background could not wait for fonts', error)
  })

  return () => {
    active = false
    window.clearTimeout(debounce)
    observer.disconnect()
    ScrollTrigger.removeEventListener('refresh', refresh)
    window.removeEventListener('resize', measure)
    window.removeEventListener('load', refresh)
  }
}
