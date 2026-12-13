import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { startLenis, stopLenis } from '../lib/lenis'
import { useIntroStore } from './introStore'
import { useIntroGate } from './useIntroGate'
import { INTRO_TIMING } from './timing'
import { Odometer } from './Odometer'
import { StampRing } from './StampRing'
import { PencilUnderline } from './PencilUnderline'
import { TearCurtain } from './TearCurtain'
import './intro.css'

type IntroProps = {
  appRoot: HTMLElement | null
}

export default function Intro({ appRoot }: IntroProps) {
  const intro = useIntroStore()
  const setIntroPhase = intro.setPhase
  const reduceMotion = useReducedMotion()
  const gateReady = useIntroGate()
  const overlayRef = useRef<HTMLDivElement>(null)
  const odometerRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const lockupRef = useRef<HTMLDivElement>(null)
  const tearRef = useRef<HTMLDivElement>(null)
  const skipAllowed = useRef(false)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const skipRef = useRef<(() => void) | null>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (window.location.pathname !== '/') {
      setIntroPhase('off')
      document.documentElement.removeAttribute('data-intro')
      return
    }
    if (reduceMotion) {
      setIntroPhase('off')
      document.documentElement.removeAttribute('data-intro')
      return
    }

    stopLenis()
    document.documentElement.setAttribute('data-intro', 'playing')
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const previousTheme = theme?.getAttribute('content') ?? '#ffffff'
    theme?.setAttribute('content', '#0A0A0A')
    appRoot?.setAttribute('inert', '')

    const introHiddenElements = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.announcement, .wordmark, .desktop-nav, .header-actions, .mobile-menu-toggle',
      ),
    )
    const previousHiddenStyles = introHiddenElements.map((element) => ({
      element,
      opacity: element.style.opacity,
      visibility: element.style.visibility,
    }))
    introHiddenElements.forEach((element) => {
      element.style.opacity = '0'
      element.style.visibility = 'hidden'
    })
    const brand = document.querySelector<HTMLElement>('.wordmark')
    if (brand) brand.style.opacity = '0'

    let cleanedUp = false
    const failSafe = window.setTimeout(() => cleanupRef.current?.(), 6000)
    const allowSkip = window.setTimeout(() => {
      skipAllowed.current = true
    }, INTRO_TIMING.skipClickDelay * 1000)

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        skip()
      } else if (skipAllowed.current) {
        skip()
      }
    }

    function onPointerDown() {
      if (skipAllowed.current) skip()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)

    cleanupRef.current = () => {
      if (cleanedUp) return
      cleanedUp = true
      window.clearTimeout(failSafe)
      window.clearTimeout(allowSkip)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
      timelineRef.current?.kill()
      timelineRef.current = null
      document.documentElement.removeAttribute('data-intro')
      appRoot?.removeAttribute('inert')
      theme?.setAttribute('content', previousTheme)
      previousHiddenStyles.forEach(({ element, opacity, visibility }) => {
        element.style.opacity = opacity
        element.style.visibility = visibility
      })
      try {
        sessionStorage.setItem('36p-intro', '1')
      } catch (error) {
        console.warn('Could not save intro completion state', error)
      }
      setIntroPhase('done')
      startLenis()
      void document.fonts.ready.then(() => ScrollTrigger.refresh())
      setVisible(false)
    }

    function skip() {
      const timeline = timelineRef.current
      if (!timeline) {
        cleanupRef.current?.()
        return
      }
      setIntroPhase('skipped')
      timeline.tweenTo('cleanup', {
        duration: INTRO_TIMING.skipReveal,
        onComplete: () => cleanupRef.current?.(),
      })
    }
    skipRef.current = skip

    return () => {
      window.clearTimeout(failSafe)
      window.clearTimeout(allowSkip)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
      if (!cleanedUp) cleanupRef.current?.()
    }
  }, [appRoot, reduceMotion, setIntroPhase])

  useGSAP(
    () => {
      if (!overlayRef.current) return

      const isMobile = window.matchMedia('(max-width: 767px)').matches
      const stack = gsap.utils.toArray<HTMLElement>(
        '.intro-odometer-stack',
        odometerRef.current,
      )
      const ring = ringRef.current
      const lockup = lockupRef.current
      const tear = tearRef.current
      const progress = overlayRef.current.querySelector<HTMLElement>(
        '.intro-progress-fill',
      )
      const cursor = overlayRef.current.querySelector<HTMLElement>(
        '.intro-cursor',
      )
      const caption = overlayRef.current.querySelector<HTMLElement>(
        '.intro-tap-caption',
      )
      const projectLetters = gsap.utils.toArray<HTMLElement>(
        '.intro-project-letter',
        lockupRef.current,
      )
      const projectCursor = lockupRef.current?.querySelector<HTMLElement>(
        '.intro-project-cursor',
      )
      const pencilPath = lockupRef.current?.querySelector<SVGPathElement>(
        '.intro-pencil-path',
      )
      const pencilSprite = lockupRef.current?.querySelector<SVGElement>(
        '.intro-pencil-sprite',
      )
      if (
        !ring ||
        !lockup ||
        !tear ||
        !odometerRef.current ||
        !cursor ||
        !projectCursor ||
        !pencilPath ||
        !pencilSprite
      ) return

      gsap.set(stack, { y: 0, transformOrigin: '50% 50%' })
      gsap.set(ring, { xPercent: -50, yPercent: -50, scale: 1.55, opacity: 0, rotation: -24 })
      gsap.set(projectLetters, { opacity: 0 })
      gsap.set(projectCursor, { opacity: 0 })
      gsap.set(pencilPath, { strokeDasharray: 280, strokeDashoffset: 280 })
      gsap.set(pencilSprite, { opacity: 0 })
      gsap.set(lockup, { xPercent: -50, opacity: 1 })
      gsap.set(odometerRef.current, { xPercent: -50, yPercent: -50 })
      gsap.set(tear, { yPercent: 0 })

      setIntroPhase('playing')
      const timeline = gsap.timeline({
        paused: true,
        onComplete: () => cleanupRef.current?.(),
      })
      timelineRef.current = timeline

      timeline.addLabel('count', INTRO_TIMING.count)
      timeline.fromTo(
        cursor,
        { opacity: 0 },
        { opacity: 1, duration: 0.15, repeat: 3, yoyo: true, ease: 'steps(1)' },
        0,
      )
      timeline.to(cursor, { opacity: 0, duration: 0.05 }, 0.3)
      timeline.fromTo(
        odometerRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'expo.out' },
        0.3,
      )
      timeline.fromTo(
        caption,
        { opacity: 0 },
        { opacity: 1, duration: 0.2 },
        0.45,
      )

      const odometerState = { n: 0, velocity: 0 }
      let previousTens = 0
      timeline.to(
        odometerState,
        {
          n: 36,
          duration: isMobile ? 1.2 : 1.6,
          ease: 'expo.out',
          onUpdate: () => {
            const n = odometerState.n
            const tens = Math.floor(n / 10)
            const wrap = gsap.utils.clamp(
              0,
              1,
              (n % 10 - 8) / 2,
            )
            const smooth = wrap * wrap * (3 - 2 * wrap)
            const tensOffset = tens + smooth
            const onesOffset = n % 10
            const cellHeight =
              odometerRef.current?.querySelector<HTMLElement>(
                '.intro-odometer-cell',
              )?.getBoundingClientRect().height ?? 300

            gsap.set(stack[1], {
              y: -tensOffset * cellHeight,
            })
            gsap.set(stack[0], {
              y: -onesOffset * cellHeight,
            })

            if (tens !== previousTens) {
              previousTens = tens
            }
            odometerState.velocity = gsap.utils.clamp(
              0,
              1,
              Math.abs(odometerState.n - 36) / 36,
            )
            gsap.set(stack, {
              scaleY: 1 + odometerState.velocity * 0.06,
            })
            if (progress) gsap.set(progress, { scaleX: n / 36 })
          },
        },
        0.3,
      )

      timeline.addLabel('lock', INTRO_TIMING.lock)
      timeline.to(
        stack,
        { scaleY: 1, scaleX: 1.04, duration: 0.08, ease: 'power4.in' },
        INTRO_TIMING.lock,
      )
      timeline.to(
        stack,
        { scaleX: 1, duration: 0.28, ease: 'back.out(2.2)' },
        INTRO_TIMING.lock + 0.08,
      )
      timeline.to(
        odometerRef.current,
        {
          x: 4,
          duration: 0.03,
          repeat: 3,
          yoyo: true,
          ease: 'none',
        },
        INTRO_TIMING.lock,
      )

      timeline.addLabel('stamp', INTRO_TIMING.stamp)
      timeline.to(
        ring,
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.22,
          ease: 'power4.in',
        },
        INTRO_TIMING.stamp,
      )
      timeline.to(
        ring.querySelector('.intro-ring-pulse'),
        { scale: 1.12, opacity: 0, duration: 0.35, ease: 'power2.out' },
        INTRO_TIMING.stamp + 0.1,
      )
      timeline.to(
        ring,
        { rotation: '+=360', duration: 0.9, ease: 'none' },
        INTRO_TIMING.stamp + 0.35,
      )

      timeline.addLabel('type', INTRO_TIMING.type)
      projectLetters.forEach((letter, index) => {
        timeline.to(
          letter,
          { opacity: 1, duration: 0.01 },
          INTRO_TIMING.type + index * 0.07,
        )
      })
      timeline.to(
        projectCursor,
        { opacity: 1, duration: 0.01 },
        INTRO_TIMING.type,
      )
      timeline.to(
        lockup,
        { x: -6, duration: 0.08, ease: 'power2.out' },
        INTRO_TIMING.type + 0.49,
      )
      timeline.to(
        lockup,
        { x: 0, duration: 0.07, ease: 'power2.in' },
        INTRO_TIMING.type + 0.57,
      )
      timeline.to(projectCursor, { opacity: 0, duration: 0.05 }, 2.6)

      timeline.addLabel('pencil', INTRO_TIMING.pencil)
      timeline.to(
        pencilSprite,
        { opacity: 1, duration: 0.05 },
        INTRO_TIMING.pencil,
      )
      timeline.to(
        pencilPath,
        { strokeDashoffset: 0, duration: 0.55, ease: 'power1.inOut' },
        INTRO_TIMING.pencil,
      )
      timeline.to(
        pencilSprite,
        { x: 250, y: -7, rotation: 25, duration: 0.55, ease: 'power1.inOut' },
        INTRO_TIMING.pencil,
      )
      timeline.to(
        pencilSprite,
        { y: '-=20', opacity: 0, duration: 0.2 },
        INTRO_TIMING.pencil + 0.55,
      )

      timeline.addLabel('handoff', INTRO_TIMING.handoff)
      timeline.call(() => {
        setIntroPhase('handoff')
        document.querySelectorAll<HTMLElement>(
          '.announcement, .wordmark, .desktop-nav, .header-actions, .mobile-menu-toggle',
        ).forEach((element) => {
          element.style.opacity = '1'
          element.style.visibility = 'visible'
        })
      }, [], INTRO_TIMING.handoff)

      const target36 = document.querySelector<HTMLElement>('[data-brand-36]')
      const targetWord = document.querySelector<HTMLElement>('[data-brand-word]')
      if (target36 && targetWord) {
        const startRect = odometerRef.current?.getBoundingClientRect()
        const target36Rect = target36.getBoundingClientRect()
        const targetWordRect = targetWord.getBoundingClientRect()
        timeline.to(
          odometerRef.current,
          {
            x: target36Rect.left - (startRect?.left ?? 0),
            y: target36Rect.top - (startRect?.top ?? 0),
            scale:
              target36Rect.height / (odometerRef.current?.getBoundingClientRect().height ?? 1),
            opacity: 0,
            duration: 0.9,
            ease: 'expo.inOut',
          },
          INTRO_TIMING.handoff,
        )
        projectLetters.forEach((letter, index) => {
          const letterRect = letter.getBoundingClientRect()
          timeline.to(
            letter,
            {
              x: targetWordRect.left - letterRect.left + index * 1,
              y: targetWordRect.top - letterRect.top,
              opacity: 0,
              duration: 0.9,
              ease: 'expo.inOut',
            },
            INTRO_TIMING.handoff,
          )
        })
      }

      timeline.to(
        ring,
        { scale: 1.8, opacity: 0, duration: 0.5, ease: 'power2.in' },
        INTRO_TIMING.handoff,
      )
      timeline.to(
        tear,
        { yPercent: -100, duration: 0.9, ease: 'expo.inOut' },
        INTRO_TIMING.handoff + 0.15,
      )
      timeline.to(
        overlayRef.current.querySelector('.intro-perforations'),
        { opacity: 0, duration: 0.35 },
        INTRO_TIMING.handoff,
      )

      timeline.addLabel('cleanup', INTRO_TIMING.cleanup)
      if (!isMobile) timeline.duration(Math.max(timeline.duration(), INTRO_TIMING.desktopDuration))
      else timeline.duration(Math.max(timeline.duration(), INTRO_TIMING.mobileDuration))
      timeline.timeScale(1.2)
    },
    { scope: overlayRef },
  )

  useEffect(() => {
    if (!gateReady || !timelineRef.current) return
    const timeline = timelineRef.current
    if (timeline.paused()) timeline.play()
  }, [gateReady])

  useEffect(() => {
    if (intro.phase !== 'done') return
    document.documentElement.removeAttribute('data-intro')
  }, [intro.phase])

  return (
    <AnimatePresence>
      {visible && !reduceMotion && (
        <motion.div
          ref={overlayRef}
          className="intro-overlay"
          role="status"
          aria-label="Loading 36 Project"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
        >
          <div className="intro-grain" aria-hidden="true" />
          <div className="intro-perforations intro-perforations--left" aria-hidden="true" />
          <div className="intro-perforations intro-perforations--right" aria-hidden="true" />
          <button
            className="intro-skip"
            type="button"
            onPointerDown={(event) => {
              event.stopPropagation()
              skipRef.current?.()
            }}
            onClick={(event) => event.stopPropagation()}
          >
            Skip intro
          </button>
          <div className="intro-cursor" aria-hidden="true" />
          <div ref={odometerRef}>
            <Odometer />
          </div>
          <span className="intro-tap-caption" aria-hidden="true">tap, tap</span>
          <div className="intro-progress" aria-hidden="true">
            <div className="intro-progress-fill" />
          </div>
          <div className="intro-ring-stage" ref={ringRef}>
            <StampRing />
          </div>
          <div className="intro-lockup" ref={lockupRef}>
            <span className="intro-project" aria-hidden="true">
              {Array.from('PROJECT').map((letter, index) => (
                <span className="intro-project-letter" key={`${letter}-${index}`}>
                  {letter}
                </span>
              ))}
              <span className="intro-project-cursor" aria-hidden="true" />
            </span>
            <PencilUnderline />
          </div>
          <div ref={tearRef}>
            <TearCurtain />
          </div>
          {import.meta.env.DEV && <IntroDebug timelineRef={timelineRef} />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function IntroDebug({
  timelineRef,
}: {
  timelineRef: React.RefObject<gsap.core.Timeline | null>
}) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!timelineRef.current) return
    timelineRef.current.pause()
  }, [timelineRef])

  if (!new URLSearchParams(window.location.search).has('introDebug')) return null

  return (
    <div className="intro-debug">
      <label>
        count · lock · stamp · type · pencil · ready · handoff
        <input
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={progress}
          onChange={(event) => {
            const next = Number(event.target.value)
            setProgress(next)
            timelineRef.current?.progress(next)
          }}
        />
      </label>
    </div>
  )
}
