import { useEffect, useState } from 'react'

export function useIntroGate() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const timeout = window.setTimeout(() => setReady(true), 1000)
    void document.fonts.ready.then(() => {
      if (!cancelled) setReady(true)
    })

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [])

  return ready
}
