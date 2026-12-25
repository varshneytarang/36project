import { useEffect, useState, type ComponentType } from 'react'

type NetworkInformation = {
  saveData?: boolean
  effectiveType?: string
}

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number },
  ) => number
  cancelIdleCallback?: (handle: number) => void
}

export function readBackgroundPreference() {
  try {
    return localStorage.getItem('36p-bg') !== 'off'
  } catch {
    return false
  }
}

function backgroundCanLoad() {
  if (
    !readBackgroundPreference() ||
    new URLSearchParams(window.location.search).get('bg') === '0' ||
    import.meta.env.VITE_BG_ENABLED === 'false'
  ) {
    return false
  }

  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (connection?.saveData || /^(2g|3g)$/i.test(connection?.effectiveType ?? '')) return false
  if (typeof HTMLCanvasElement === 'undefined') return false

  try {
    const probe = document.createElement('canvas')
    const context = probe.getContext('webgl2') ?? probe.getContext('webgl')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

export function useBackgroundLoad(ready: boolean) {
  const [Layer, setLayer] = useState<ComponentType | null>(null)

  useEffect(() => {
    let cancelled = false
    let loaded = document.readyState === 'complete'
    let idle = false
    let requested = false
    let fallbackTimer = 0
    let idleHandle: number | undefined
    const idleWindow = window as IdleWindow

    const tryLoad = () => {
      if (cancelled || requested || !loaded || !idle || !ready || !backgroundCanLoad()) {
        return
      }
      requested = true
      void import('./BackgroundLayer').then(
        ({ BackgroundLayer }) => {
          if (!cancelled) setLayer(() => BackgroundLayer)
        },
        (error: unknown) => {
          console.error('Could not load the optional particle background', error)
        },
      )
    }

    const onLoad = () => {
      loaded = true
      tryLoad()
    }
    const onPreferenceChange = () => {
      if (readBackgroundPreference()) tryLoad()
    }

    if (!loaded) window.addEventListener('load', onLoad, { once: true })
    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(() => {
        idle = true
        tryLoad()
      }, { timeout: 2000 })
    } else {
      fallbackTimer = window.setTimeout(() => {
        idle = true
        tryLoad()
      }, 200)
    }
    window.addEventListener('36project:bg-toggle', onPreferenceChange)
    window.addEventListener('storage', onPreferenceChange)
    tryLoad()

    return () => {
      cancelled = true
      window.removeEventListener('load', onLoad)
      window.removeEventListener('36project:bg-toggle', onPreferenceChange)
      window.removeEventListener('storage', onPreferenceChange)
      window.clearTimeout(fallbackTimer)
      if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle)
    }
  }, [ready])

  return Layer
}
