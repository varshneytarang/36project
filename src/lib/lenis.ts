import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { motionTokens } from './motion'

let lenisInstance: Lenis | null = null

export function stopLenis() {
  lenisInstance?.stop()
}

export function startLenis() {
  lenisInstance?.start()
}

export function useLenisScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({ duration: motionTokens.smoothScrollDuration })
    lenisInstance = lenis
    const updateScroll = () => ScrollTrigger.update()
    // GSAP's ticker uses seconds; Lenis expects milliseconds.
    const raf = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', updateScroll)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      lenis.off('scroll', updateScroll)
      gsap.ticker.remove(raf)
      lenis.destroy()
      if (lenisInstance === lenis) lenisInstance = null
    }
  }, [])
}
