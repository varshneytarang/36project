import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from 'motion/react'
import type * as THREE from 'three'
import { site } from '../content/site'
import { Scene, type SceneDebugState } from './Scene'
import type { BackgroundTier } from './config'
import './background.css'

type BoundaryProps = {
  onFailure: (error: Error) => void
  children: ReactNode
}

type BoundaryState = { failed: boolean }

class BackgroundErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false }

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onFailure(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string }

function backgroundAllowed() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  return (
    new URLSearchParams(window.location.search).get('bg') !== '0' &&
    import.meta.env.VITE_BG_ENABLED !== 'false' &&
    !connection?.saveData &&
    !/^(2g|3g)$/i.test(connection?.effectiveType ?? '')
  )
}

function getTier(reducedMotion: boolean): BackgroundTier {
  if (reducedMotion) return 'static'
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  if (
    navigator.maxTouchPoints > 0 ||
    (navigator.hardwareConcurrency || 8) <= 4 ||
    memory <= 4
  ) {
    return 'lite'
  }
  return 'full'
}

function createsStackingContext(element: HTMLElement) {
  const style = getComputedStyle(element)
  const positioned = style.position === 'fixed' || style.position === 'sticky'
  const positionedWithLayer = style.position !== 'static' && style.zIndex !== 'auto'
  const willChange = style.willChange.split(',').some((value) =>
    ['transform', 'filter', 'opacity', 'perspective'].includes(value.trim()),
  )
  const contain = style.contain.split(' ').some((value) =>
    ['layout', 'paint', 'strict', 'content'].includes(value),
  )
  return (
    positioned ||
    positionedWithLayer ||
    style.transform !== 'none' ||
    style.filter !== 'none' ||
    Number(style.opacity) < 1 ||
    style.isolation === 'isolate' ||
    willChange ||
    contain
  )
}

function hasDependentAbsoluteDescendant(section: HTMLElement) {
  const positionedChildren = Array.from(section.querySelectorAll<HTMLElement>('*')).filter(
    (element) => getComputedStyle(element).position === 'absolute',
  )
  return positionedChildren.some((element) => {
    let ancestor = element.parentElement
    while (ancestor && ancestor !== section) {
      if (getComputedStyle(ancestor).position !== 'static') return false
      ancestor = ancestor.parentElement
    }
    return true
  })
}

function applySectionTones() {
  const previousTones: Array<{ element: HTMLElement; value: string | null }> = []
  for (const [selector, tone] of Object.entries(site.sectionTones)) {
    const element = document.querySelector<HTMLElement>(selector)
    if (!element) continue
    previousTones.push({ element, value: element.getAttribute('data-tone') })
    element.setAttribute('data-tone', tone)
  }

  const failed: string[] = []
  const previousLayers: Array<{ element: HTMLElement; value: string | null }> = []
  for (const [selector, tone] of Object.entries(site.sectionTones)) {
    if (tone !== 'ink') continue
    const section = document.querySelector<HTMLElement>(selector)
    if (!section) continue

    const pinnedWrapper = section.closest<HTMLElement>('.pin-spacer')
    const target = pinnedWrapper ?? section
    let ancestor = target.parentElement
    let unsafe = false
    while (ancestor && ancestor !== document.body) {
      if (createsStackingContext(ancestor)) {
        unsafe = true
        break
      }
      ancestor = ancestor.parentElement
    }
    if (createsStackingContext(document.body)) unsafe = true
    if (!pinnedWrapper && (createsStackingContext(section) || hasDependentAbsoluteDescendant(section))) {
      unsafe = true
    }

    const before = getComputedStyle(target, '::before').content
    const after = getComputedStyle(target, '::after').content
    const beforeAvailable = before === 'none' || before === 'normal'
    const afterAvailable = after === 'none' || after === 'normal'
    if (unsafe || (!beforeAvailable && !afterAvailable)) {
      failed.push(selector)
      continue
    }

    if (pinnedWrapper) {
      previousTones.push({
        element: pinnedWrapper,
        value: pinnedWrapper.getAttribute('data-tone'),
      })
      pinnedWrapper.setAttribute('data-tone', 'ink')
    }
    previousLayers.push({
      element: target,
      value: target.getAttribute('data-tone-layer'),
    })
    target.setAttribute('data-tone-layer', beforeAvailable ? 'before' : 'after')
  }

  const restore = () => {
    for (const { element, value } of previousLayers) {
      if (value === null) element.removeAttribute('data-tone-layer')
      else element.setAttribute('data-tone-layer', value)
    }
    for (const { element, value } of previousTones) {
      if (value === null) element.removeAttribute('data-tone')
      else element.setAttribute('data-tone', value)
    }
  }
  return { failed, restore }
}

export function BackgroundLayer() {
  const reducedMotion = useReducedMotion()
  const tier = getTier(reducedMotion === true)
  const [enabled, setEnabled] = useState(
    () => backgroundAllowed() && readPreference(),
  )
  const [root, setRoot] = useState<HTMLElement | null>(null)
  const [debugState, setDebugState] = useState<SceneDebugState | null>(null)
  const [skippedSections, setSkippedSections] = useState<string[]>([])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const contextLostRef = useRef<EventListener | null>(null)
  const fatalRef = useRef(false)

  const fail = useCallback((error: Error) => {
    if (fatalRef.current) return
    fatalRef.current = true
    console.error('Particle background shut down safely', error)
    setEnabled(false)
  }, [])

  useEffect(() => {
    const updatePreference = () => {
      setEnabled(backgroundAllowed() && readPreference() && !fatalRef.current)
    }
    window.addEventListener('36project:bg-toggle', updatePreference)
    window.addEventListener('storage', updatePreference)
    return () => {
      window.removeEventListener('36project:bg-toggle', updatePreference)
      window.removeEventListener('storage', updatePreference)
    }
  }, [])

  useEffect(() => {
    if (!enabled || !backgroundAllowed()) return

    const container = document.createElement('div')
    container.id = 'bg-root'
    container.setAttribute('inert', '')
    container.setAttribute('aria-hidden', 'true')
    Object.assign(container.style, {
      position: 'fixed',
      inset: '0',
      width: '100%',
      height: '100lvh',
      zIndex: '-1',
      pointerEvents: 'none',
    })
    document.body.appendChild(container)
    setRoot(container)
    const toneLayers = applySectionTones()
    setSkippedSections(toneLayers.failed)
    let canvas: HTMLCanvasElement | null = null

    const onContextLost = (event: Event) => {
      event.preventDefault()
      fail(new Error('WebGL context was lost'))
    }
    contextLostRef.current = onContextLost

    return () => {
      document.documentElement.classList.remove('bg-ready')
      toneLayers.restore()
      setDebugState(null)
      setRoot(null)
      canvas = canvasRef.current
      if (canvas && contextLostRef.current) {
        canvas.removeEventListener('webglcontextlost', contextLostRef.current)
      }
      canvasRef.current = null
      contextLostRef.current = null
      window.setTimeout(() => {
        container.remove()
      }, 0)
    }
  }, [enabled, fail])

  const handleRenderer = useCallback((renderer: THREE.WebGLRenderer | null) => {
    const oldCanvas = canvasRef.current
    if (oldCanvas && contextLostRef.current) {
      oldCanvas.removeEventListener('webglcontextlost', contextLostRef.current)
    }
    if (!renderer) {
      canvasRef.current = null
      return
    }
    const canvas = renderer.domElement
    canvasRef.current = canvas
    canvas.setAttribute('aria-hidden', 'true')
    canvas.setAttribute('inert', '')
    canvas.style.pointerEvents = 'none'
    if (contextLostRef.current) {
      canvas.addEventListener('webglcontextlost', contextLostRef.current)
    }
  }, [])
  const onFirstFrame = useCallback(() => {
    document.documentElement.classList.add('bg-ready')
  }, [])

  const showDebug =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('bgDebug') === '1'

  return root
    ? createPortal(
        <>
          <BackgroundErrorBoundary onFailure={fail}>
            <Scene
              tier={tier}
              debug={showDebug}
              skippedSections={skippedSections}
              onFirstFrame={onFirstFrame}
              onRenderer={handleRenderer}
              onFatal={fail}
              onDebug={setDebugState}
            />
          </BackgroundErrorBoundary>
          {showDebug && debugState && (
            <div className="background-debug">
              {`${debugState.tier} · ${debugState.fps}fps · ${debugState.particles} pts · ${debugState.dpr}dpr`}
              <br />
              {`stage ${debugState.stage + 1} · progress ${debugState.progress.toFixed(2)}`}
              <br />
              {`ink ${debugState.ink} · skipped ${debugState.skipped.join(', ') || 'none'}`}
            </div>
          )}
        </>,
        root,
      )
    : null
}

function readPreference() {
  try {
    return localStorage.getItem('36p-bg') !== 'off'
  } catch {
    return false
  }
}
