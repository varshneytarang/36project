import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  lazy,
  Suspense,
  type Dispatch,
  type FormEvent,
  type MouseEventHandler,
  type ReactNode,
  type SetStateAction,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { annotate } from 'rough-notation'
import { getBookingUrl, getWhatsAppUrl, site } from './content/site'
import { gsap, ScrollTrigger } from './lib/gsap'
import { useGSAP } from '@gsap/react'
import { motionTokens } from './lib/motion'
import { useLenisScroll } from './lib/lenis'
import { useIntro } from './intro/introStore'
import { Seo } from './seo/Seo'
import { pages } from './seo/pages'
import { Faq } from './components/Faq'
import { DemoForm } from './components/DemoForm'
import { Testimonials } from './components/Testimonials'
import { ConsentBanner } from './analytics/ConsentBanner'
import { trackPageView } from './analytics/ga'
import { GlobePin } from './components/GlobePin'
import { openCalendlyPopup } from './components/CalendlyWidget'
import { leadSchema } from './lib/leadSchema'


const Intro = lazy(() => import('./intro/Intro'))

const keySoundStorageKey = '36project-key-sound'
const keySoundChangeEvent = '36project:key-sound-changed'
type DemoSubmissionStatus = 'idle' | 'submitting' | 'success' | 'error'
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

function subscribeToKeySound(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(keySoundChangeEvent, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(keySoundChangeEvent, onChange)
  }
}

function getKeySoundSnapshot() {
  return localStorage.getItem(keySoundStorageKey) === 'on'
}

function getKeySoundServerSnapshot() {
  return false
}

declare global {
  interface Window {
    plausible?: (
      event: string,
      options?: { props?: Record<string, string> },
    ) => void
  }
}

function trackCta(name: string) {
  window.dispatchEvent(new CustomEvent('36project:cta-click', { detail: { name } }))
  window.plausible?.('CTA Click', { props: { name } })
}

function playKeySound() {
  if (window.localStorage.getItem(keySoundStorageKey) !== 'on') return
  const AudioContext = window.AudioContext
  if (!AudioContext) return

  const context = new AudioContext()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.15, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.035)
  oscillator.frequency.setValueAtTime(880, context.currentTime)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + 0.035)
  oscillator.onended = () => {
    void context.close()
  }
}

function handleBooking(name: string): MouseEventHandler<HTMLAnchorElement> {
  return (event) => {
    trackCta(name)
    // If a Calendly URL is configured, open the popup and stay on the page.
    // The href="/book" fallback navigates normally if the popup fails.
    if (site.config.calendlyUrl) {
      event.preventDefault()
      openCalendlyPopup(name)
      return
    }
    // Legacy: open the on-page demo dialog when no Calendly URL is set.
    if (site.config.demoFormEndpoint || !site.config.bookingUrl) {
      event.preventDefault()
      window.dispatchEvent(new Event('36project:open-demo'))
    }
  }
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" className="arrow-icon">
      <path d="M3 10h13M10 4l6 6-6 6" />
    </svg>
  )
}

function KeyButton({
  href,
  children,
  secondary = false,
  onClick,
  className = '',
}: {
  href: string
  children: ReactNode
  secondary?: boolean
  onClick?: MouseEventHandler<HTMLAnchorElement>
  className?: string
}) {
  return (
    <a
      className={`key-button${secondary ? ' key-button--secondary' : ''} ${className}`}
      href={href}
      onClick={(event) => {
        playKeySound()
        onClick?.(event)
      }}
    >
      {children}
      <ArrowIcon />
    </a>
  )
}

function TypewriterArt() {
  return (
    <svg
      className="typewriter-art"
      viewBox="0 0 300 180"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <path className="art-line" d="M102 16h96v70h-96z" />
      <path className="art-line" d="M112 26h76v50h-76z" />
      <path className="art-line" d="M92 76h116v18H92z" />
      <path className="art-line" d="M56 94h188l20 61H36z" />
      <path className="art-line" d="M69 104h162l-5 15H74z" />
      <path className="art-line" d="M70 128h160" />
      <path className="art-line" d="M84 146h132" />
      <path className="art-line" d="M75 155v9m150-9v9" />
      <path className="art-line" d="M42 145h14m188 0h14" />
      <path className="art-line" d="M118 89v-6m64 6v-6" />
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((column) => (
          <circle
            key={`${row}-${column}`}
            className="art-key"
            cx={87 + column * 20 + (row % 2) * 4}
            cy={106 + row * 8}
            r={2.2}
          />
        )),
      )}
      <path className="art-line" d="M46 51h20m-10-10v20m197-10h-20m10-10v20" />
    </svg>
  )
}

function Annotation({
  children,
  type = 'underline',
}: {
  children: ReactNode
  type?: 'underline' | 'circle'
}) {
  const element = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const target = element.current
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          annotate(target, {
            type,
            color: '#0a0a0a',
            strokeWidth: 2,
            iterations: 2,
            animationDuration: motionTokens.annotationDuration,
          }).show()
          observer.disconnect()
        }
      },
      { threshold: 0.7 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [type])

  return <span ref={element}>{children}</span>
}

function Header() {
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [whoOpen, setWhoOpen] = useState(false)
  const whoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setWhoOpen(false)
      }
    }
    function handleOutsideClick(event: PointerEvent) {
      if (whoRef.current && !whoRef.current.contains(event.target as Node)) {
        setWhoOpen(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    document.addEventListener('pointerdown', handleOutsideClick)
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.removeEventListener('pointerdown', handleOutsideClick)
    }
  }, [])

  function closeMenus() {
    setMenuOpen(false)
    setWhoOpen(false)
  }

  return (
    <>
      <div className="announcement">
        <p>{site.announcement.message}</p>
        <a
          href={getBookingUrl()}
          onClick={handleBooking('announcement-demo')}
        >
          {site.announcement.link} <ArrowIcon />
        </a>
      </div>
      <header className="site-header">
        <a className="wordmark" href="/#top" onClick={closeMenus} aria-label={site.ui.homeLinkLabel}>
          <span data-brand-36>{site.name.toUpperCase().slice(0, 2)}</span>
          <span data-brand-word>{site.name.toUpperCase().slice(2)}</span>
          <span aria-hidden="true"></span>
        </a>
        <nav className="desktop-nav" aria-label={site.ui.mainNavigation}>
          {site.navigation.slice(0, 2).map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
          <div className="who-menu" ref={whoRef}>
            <button
              type="button"
              className="nav-menu-trigger"
              aria-expanded={whoOpen}
              aria-controls="who-menu-panel"
              onClick={() => setWhoOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setWhoOpen(true)
                  requestAnimationFrame(() => {
                    whoRef.current
                      ?.querySelector<HTMLAnchorElement>('.who-menu-panel a')
                      ?.focus()
                  })
                }
              }}
            >
              {site.ui.whoWeHelp} <span aria-hidden="true">⌄</span>
            </button>
            {whoOpen && (
              <div id="who-menu-panel" className="who-menu-panel">
                {site.whoWeHelp.map((item, index) => (
                  <a
                    key={item}
                    href="/#who-we-help"
                    onClick={closeMenus}
                    onKeyDown={(event) => {
                      const links = Array.from(
                        whoRef.current?.querySelectorAll<HTMLAnchorElement>(
                          '.who-menu-panel a',
                        ) ?? [],
                      )
                      if (event.key === 'ArrowDown') {
                        event.preventDefault()
                        links[(index + 1) % links.length]?.focus()
                      }
                      if (event.key === 'ArrowUp') {
                        event.preventDefault()
                        links[(index - 1 + links.length) % links.length]?.focus()
                      }
                    }}
                  >
                    {item}
                  </a>
                ))}
              </div>
            )}
          </div>
          {site.navigation.slice(2).map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <KeyButton
            href={getBookingUrl()}
            onClick={handleBooking('header-demo')}
            className="header-demo"
          >
            {site.hero.primaryCta}
          </KeyButton>
          <a
            className="header-whatsapp"
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackCta('header-whatsapp')}
          >
            {site.ui.whatsappUs}
          </a>
        </div>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? site.ui.closeMenu : site.ui.openMenu}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </header>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            className="mobile-menu"
            aria-label={site.ui.mobileNavigation}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {site.navigation.slice(0, 2).map((item) => (
              <a key={item.label} href={item.href} onClick={closeMenus}>
                {item.label}
              </a>
            ))}
            <a href="/#who-we-help" onClick={closeMenus}>
              {site.ui.whoWeHelp}
            </a>
            {site.navigation.slice(2).map((item) => (
              <a key={item.label} href={item.href} onClick={closeMenus}>
                {item.label}
              </a>
            ))}
            <KeyButton
              href={getBookingUrl()}
              onClick={(event) => {
                closeMenus()
                handleBooking('mobile-demo')(event)
              }}
            >
              {site.hero.primaryCta}
            </KeyButton>
            <a
              className="mobile-whatsapp"
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackCta('mobile-whatsapp')}
            >
              {site.hero.secondaryCta}
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}

function TypedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((word, wordIndex) =>
        /^\s+$/.test(word) ? (
          <span key={`space-${wordIndex}`}>{word}</span>
        ) : (
          <span className="hero-word" key={`word-${wordIndex}`}>
            {Array.from(word).map((character, index) => (
              <span className="hero-char" key={`${index}-${character}`}>
                {character}
              </span>
            ))}
          </span>
        ),
      )}
    </>
  )
}

function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const intro = useIntro()

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const characters = gsap.utils.toArray<HTMLElement>('.hero-char')
      gsap.set(characters, { opacity: 0 })
      const timeline = gsap.to(characters, {
        opacity: 1,
        duration: motionTokens.heroCharacterDuration,
        stagger: motionTokens.heroCharacterDelay,
        ease: 'none',
      })
      if (intro.phase === 'pending' || intro.phase === 'playing') {
        timeline.pause(0)
      }
      const finish = () => timeline.progress(1)
      document.addEventListener('pointerdown', finish)
      document.addEventListener('keydown', finish)

      return () => {
        document.removeEventListener('pointerdown', finish)
        document.removeEventListener('keydown', finish)
      }
    },
    { scope: heroRef, dependencies: [intro.phase] },
  )

  return (
    <section className="hero section-wrap" id="top" ref={heroRef}>
      <div className="hero-art-wrap">
        <TypewriterArt />
        <span className="hero-art-note" aria-hidden="true">
          {site.ui.typewriterNote}
        </span>
      </div>
      <div className="hero-paper">
        <img
          className="hero-campus-image"
          src="/images/campus-banner.png"
          alt="A white campus building with a central dome and landscaped foreground."
          width={612}
          height={326}
          decoding="async"
        />
        <div className="hero-stamp">
          <span className="stamp-star" aria-hidden="true">*</span>
          {site.hero.eyebrow}
        </div>
        <h1
          aria-label={`${site.hero.titleBefore} ${site.hero.highlightedWord}, ${site.hero.titleAfter}`}
        >
          <span aria-hidden="true">
            <TypedText text={site.hero.titleBefore} />{' '}
            <Annotation type="circle">
              <TypedText text={site.hero.highlightedWord} />
            </Annotation>
            <br />
            <span className="hero-title-sub">
              <TypedText text={site.hero.titleAfter} />
            </span>
          </span>
        </h1>
        <p className="hero-copy">{site.hero.description}</p>
        <div className="hero-actions">
          <KeyButton
            href={getBookingUrl()}
            onClick={handleBooking('hero-demo')}
          >
            {site.hero.primaryCta}
          </KeyButton>
          <KeyButton
            href={getWhatsAppUrl()}
            secondary
            onClick={() => trackCta('hero-whatsapp')}
            className="whatsapp-button"
          >
            {site.hero.secondaryCta}
          </KeyButton>
        </div>
        <span className="hero-hand-note">{site.hero.handwrittenNote}</span>
      </div>
      <div className="trust-strip" aria-label={site.ui.atAGlance}>
        {site.trust.map((item) => (
          <div className="trust-item" key={item.title}>
            <span>{item.title}</span>
            <strong>{item.detail}</strong>
          </div>
        ))}
      </div>
      <a className="scroll-cue" href="/#solutions">
        {site.ui.scrollToExplore} <span aria-hidden="true">↓</span>
      </a>
    </section>
  )
}

function Solutions() {
  return (
    <section className="section section-solutions" id="solutions">
      <div className="section-wrap">
        <div className="section-heading reveal">
          <span className="eyebrow">{site.solutions.eyebrow}</span>
          <h2>
            <Annotation>{site.solutions.title}</Annotation>
            <br />
            {site.solutions.titleEnd}
          </h2>
          <p>{site.solutions.description}</p>
        </div>
        <div className="solution-grid">
          {site.solutions.cards.map((card) => (
            <article className="solution-card reveal" key={card.number}>
              <span className="card-number">{card.number}</span>
              <ArrowIcon />
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <div className="card-best">
                <span>{site.ui.bestFor}</span> {card.bestFor}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Approach() {
  return (
    <section className="section section-approach" id="approach">
      <div className="section-wrap approach-grid">
        <div className="approach-copy reveal">
          <span className="eyebrow">{site.approach.eyebrow}</span>
          <h2>{site.approach.title}</h2>
          {site.approach.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <span className="approach-closing">
            <Annotation type="circle">{site.approach.closing}</Annotation>
          </span>
        </div>
        <div className="approach-paper reveal">
          <span className="paper-clip" aria-hidden="true" />
          <span className="eyebrow">{site.approach.noteTitle}</span>
          <ul>
            {site.approach.checklist.map((item) => (
              <li key={item}>
                <span aria-hidden="true">✓</span>
                {item === site.whyUs.pillars[2].title ? (
                  <Annotation type="circle">{item}</Annotation>
                ) : (
                  item
                )}
              </li>
            ))}
          </ul>
          <span className="paper-signature">{site.name}</span>
        </div>
      </div>
    </section>
  )
}

function WhyUs() {
  return (
    <section className="section section-why" id="why-us">
      <div className="section-wrap">
        <div className="section-heading reveal">
          <span className="eyebrow">{site.whyUs.eyebrow}</span>
          <h2>{site.whyUs.title}</h2>
          <p>{site.whyUs.subtitle}</p>
        </div>
        <div className="pillars">
          {site.whyUs.pillars.map((pillar) => (
            <article className="pillar reveal" key={pillar.number}>
              <span className="pillar-number">{pillar.number}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </article>
          ))}
        </div>
        <div className="why-card-grid">
          {site.whyUs.cards.map((card, index) => (
            <article
              className={`why-card reveal${index % 2 ? ' why-card--tilt' : ''}`}
              key={card}
            >
              <span className="paper-clip" aria-hidden="true" />
              <span className="why-card-mark" aria-hidden="true">
                {index === 0 ? '*' : index === 1 ? '>' : index === 2 ? '+' : '~'}
              </span>
              <h3>{card}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Process() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!sectionRef.current) return

      const cards = Array.from(
        sectionRef.current.querySelectorAll<HTMLElement>('.process-card'),
      )
      const progress = sectionRef.current.querySelector<HTMLElement>(
        '.process-progress',
      )
      const stamps = cards
        .slice(1)
        .map((card) => card.querySelector<HTMLElement>('.process-number'))
        .filter((stamp): stamp is HTMLElement => stamp !== null)
      const media = gsap.matchMedia()

      media.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.set(cards.slice(1), { yPercent: 100 })
          gsap.set(stamps, { scale: 1.6, opacity: 0, rotate: -10 })
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 76px',
              end: '+=300%',
              pin: true,
              scrub: 0.6,
            },
          })

          cards.slice(1).forEach((card, index) => {
            const position = index
            timeline.to(
              card,
              { yPercent: 0, rotate: 0, duration: 1, ease: 'none' },
              position,
            )
            timeline.to(
              cards[index],
              { scale: 0.96, y: -20, duration: 1, ease: 'none' },
              position,
            )
            if (stamps[index]) {
              timeline.to(
                stamps[index],
                {
                  scale: 1,
                  opacity: 1,
                  rotate: -4,
                  duration: 0.22,
                  ease: 'power4.in',
                },
                position + 0.78,
              )
            }
          })
          if (progress) {
            timeline.to(progress, { scaleY: 1, duration: 3, ease: 'none' }, 0)
          }
        },
      )

      media.add(
        '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.fromTo(
            cards,
            { y: motionTokens.revealDistance, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: motionTokens.revealDuration,
              stagger: 0.1,
              ease: motionTokens.revealEase,
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 80%',
                once: true,
              },
            },
          )
        },
      )
      return () => media.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      className="section section-process"
      id="how-we-work"
      ref={sectionRef}
    >
      <div className="section-wrap">
        <div className="section-heading reveal">
          <span className="eyebrow">{site.process.eyebrow}</span>
          <h2>{site.process.title}</h2>
        </div>
        <div className="process-list">
          <span className="process-progress" aria-hidden="true" />
          {site.process.steps.map((step) => (
            <article className="process-card" key={step.number}>
              <span className="process-number">{step.number}</span>
              <div className="process-main">
                <span className="process-timing">{step.timing}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
              <ArrowIcon />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="section section-about" id="about">
      <div className="section-wrap about-grid">
        <div className="about-copy reveal">
          <span className="eyebrow">{site.about.eyebrow}</span>
          <h2>{site.about.title}</h2>
          <p>{site.about.description}</p>
          {site.config.showTestimonial && site.config.testimonial.quote && (
            <blockquote className="testimonial">
              <span aria-hidden="true">“</span>
              <p>{site.config.testimonial.quote}</p>
              <cite>{site.config.testimonial.attribution}</cite>
            </blockquote>
          )}
        </div>
        <div className="location-sheet reveal" id="who-we-help">
          <span className="location-sheet-label">{site.ui.locationLabel}</span>
          <p>{site.ui.locationIntro}</p>
          <ul>
            {site.about.industries.map((industry, index) => (
              <li key={industry}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {industry}
              </li>
            ))}
          </ul>
          <GlobePin />
        </div>
      </div>
      <div className="industry-marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...site.marquee, ...site.marquee].map((message, index) => (
            <span key={`${message}-${index}`}>{message}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const whatsappUrl = getWhatsAppUrl()

  return (
    <section className="section section-contact" id="contact">
      <div className="contact-sheet reveal">
        <span className="eyebrow">{site.finalCta.eyebrow}</span>
        {site.config.showLetterOpener && (
          <p className="contact-greeting">{site.finalCta.greeting}</p>
        )}
        <h2>{site.finalCta.title}</h2>
        <p className="contact-description">{site.finalCta.description}</p>
        <h3>{site.finalCta.listTitle}</h3>
        <ul className="contact-list">
          {site.finalCta.items.map((item) => (
            <li key={item}>
              <span aria-hidden="true">✓</span>
              {item}
            </li>
          ))}
        </ul>
        <div className="contact-actions">
          <KeyButton
            href={getBookingUrl()}
            onClick={handleBooking('final-demo')}
          >
            {site.finalCta.primaryCta}
          </KeyButton>
          <KeyButton
            href={whatsappUrl}
            secondary
            onClick={() => trackCta('final-whatsapp')}
            className="whatsapp-button"
          >
            {site.finalCta.secondaryCta}
          </KeyButton>
        </div>
        {site.config.forms.enabled && (
          <div className="contact-form-sheet">
            <DemoForm />
          </div>
        )}
        {!site.config.bookingUrl && site.config.whatsappNumber.length === 0 && (
          <p className="contact-config-note">
            {site.ui.bookingConfigNote}
          </p>
        )}
        <p className="contact-signoff">{site.finalCta.signoff}</p>
        <svg className="signature-art" viewBox="0 0 280 60" aria-hidden="true" focusable="false">
          <path d="M8 43c14-25 16-28 20-26 5 2-1 20-4 28 9-16 17-28 21-26 4 2-1 13-4 21 9-14 16-22 20-20 4 2-5 18-3 20 1 2 7-5 12-10 5 12 16 11 22 3 4-6-2-12-7-7-7 7-7 17-2 19 9 4 18-8 26-18-3 8-7 16-3 18 5 3 13-5 19-11 0 7 3 10 8 10 7 0 12-5 19-12 5 12 15 13 22 4 6-8-3-15-9-8-7 9-4 18 5 18 10 0 19-8 29-19-3 7-8 16-3 18 6 2 15-6 22-13" />
        </svg>
      </div>
    </section>
  )
}

function Footer() {
  const tel = site.config.phone ? `tel:${site.config.phone}` : undefined
  const mailto = site.config.email ? `mailto:${site.config.email}` : undefined
  const keySoundEnabled = useSyncExternalStore(
    subscribeToKeySound,
    getKeySoundSnapshot,
    getKeySoundServerSnapshot,
  )

  function toggleKeySound() {
    const nextEnabled = !keySoundEnabled
    localStorage.setItem(keySoundStorageKey, nextEnabled ? 'on' : 'off')
    window.dispatchEvent(new Event(keySoundChangeEvent))
  }

  return (
    <footer className="site-footer">
      <div className="section-wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="footer-wordmark" href="/#top">
              {site.name.toUpperCase()}
            </a>
            <p>{site.footer.description}</p>
          </div>
          <div className="footer-column">
            <p className="footer-heading">{site.footer.headings.explore}</p>
            {site.footer.exploreLinks.map((item) => (
              <a href={item.href} key={item.label}>{item.label}</a>
            ))}
            <a href="/about">About 36 Project</a>
            <a href="/book">Book a Free Demo</a>
            <a href="/solutions/ai-automation-india">AI Automation Guide</a>
            <a href="/solutions/custom-crm-erp-india">Custom CRM &amp; ERP Guide</a>
            <a href="/guides/whatsapp-ai-chatbot-crm-india">WhatsApp AI Chatbot Guide</a>
            <a href="/guides/custom-crm-vs-saas-indian-smbs">Custom CRM vs SaaS</a>
          </div>
          <div className="footer-column">
            <p className="footer-heading">{site.footer.headings.build}</p>
            {site.solutions.cards.map((card) => (
              <a key={card.number} href="/#solutions">
                {card.title}
              </a>
            ))}
          </div>
          <div className="footer-column">
            <p className="footer-heading">{site.footer.headings.reach}</p>
            {site.config.locations.map((location) => (
              <div key={location.name}>
                <strong>{location.name}</strong>
                <address>{location.address}</address>
              </div>
            ))}
            {mailto && <a href={mailto}>{site.config.email}</a>}
            {tel && (
              <a href={`tel:${site.config.phone.replace(/[^\d+]/g, '')}`}>
                {site.config.phone}
              </a>
            )}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackCta('footer-whatsapp')}
            >
              {site.footer.contactLabel} <ArrowIcon />
            </a>
            <nav className="footer-social" aria-label="36 Project on social media">
              {site.social.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`36 Project on ${s.label}`}
                >
                  <svg aria-hidden="true" focusable="false" width="18" height="18">
                    <use href={`/icons.svg#${s.id}-icon`} />
                  </svg>
                </a>
              ))}
            </nav>
            <a href="/privacy">Privacy Policy</a>
            <button
              type="button"
              className="footer-cookie-settings"
              onClick={() => window.dispatchEvent(new Event('36project:cookie-settings'))}
            >
              Cookie settings
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{site.footer.copyright}</span>
          <div className="footer-bottom-actions">
            <button
              className="sound-toggle"
              type="button"
              aria-label={site.ui.keyboardToggle}
              aria-pressed={keySoundEnabled}
              onClick={toggleKeySound}
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 18">
                <rect x="1" y="1" width="22" height="16" rx="1" />
                <path d="M5 5h1m3 0h1m3 0h1m3 0h1M5 9h1m3 0h1m3 0h1m3 0h1M8 13h8" />
              </svg>
              {keySoundEnabled ? site.ui.keysSoundOn : site.ui.keysSoundOff}
            </button>
            <a href="/#top">{site.ui.backToTop} ↑</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function MobileCtaBar() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero')
    if (!hero) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0.1 },
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`mobile-cta-bar${visible ? ' is-visible' : ''}`}>
      <a href={getBookingUrl()} onClick={handleBooking('sticky-demo')}>
        {site.hero.primaryCta}
      </a>
      <a
        href={getWhatsAppUrl()}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackCta('sticky-whatsapp')}
      >
        {site.ui.whatsappShort}
      </a>
    </div>
  )
}

function DemoDialog({
  open,
  onClose,
  submissionStatus,
  setSubmissionStatus,
}: {
  open: boolean
  onClose: () => void
  submissionStatus: DemoSubmissionStatus
  setSubmissionStatus: Dispatch<SetStateAction<DemoSubmissionStatus>>
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const submissionStartedAt = useRef(0)
  const reduceMotion = useReducedMotion()
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  useIsomorphicLayoutEffect(() => {
    if (!open) return

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    submissionStartedAt.current = Date.now()
    dialogRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled])',
        ),
      )
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [open, onClose])

  async function submitDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    formData.set('_mountedAt', String(submissionStartedAt.current))
    const validation = leadSchema.safeParse(Object.fromEntries(formData.entries()))
    if (!validation.success) {
      const nextErrors: Record<string, string> = {}
      validation.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? '')
        if (key) nextErrors[key] = issue.message
      })
      setValidationErrors(nextErrors)
      return
    }

    if (Date.now() - submissionStartedAt.current < 3000) {
      setValidationErrors({
        form: 'Please wait a moment before sending your request.',
      })
      return
    }

    const message = [
      site.whatsappMessage,
      `${site.demoDialog.fields.name}: ${String(formData.get('name') ?? '')}`,
      `${site.demoDialog.fields.whatsapp}: ${String(formData.get('whatsapp') ?? '')}`,
      `${site.demoDialog.fields.businessType}: ${String(formData.get('businessType') ?? '')}`,
      `${site.demoDialog.fields.challenge}: ${String(formData.get('challenge') ?? '')}`,
    ].join('\n')

    setSubmissionStatus('submitting')
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      })
      if (response.status === 503) {
        window.open(
          site.config.bookingUrl || getWhatsAppUrl(message),
          '_blank',
          'noopener,noreferrer',
        )
        onClose()
        return
      }
      if (!response.ok) {
        const body = await response.json() as { error?: string }
        throw new Error(body.error || `Demo request failed with status ${response.status}`)
      }
      const result = await response.json() as { redirect?: string }
      window.location.assign(result.redirect || '/thank-you?lead=1')
    } catch (error) {
      console.error('Demo request submission failed', error)
      setSubmissionStatus('error')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="dialog-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={dialogRef}
            className="demo-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-dialog-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <button
              className="dialog-close"
              type="button"
              aria-label={site.demoDialog.closeButton}
              onClick={onClose}
            >
              ×
            </button>
            <span className="eyebrow">{site.finalCta.eyebrow}</span>
            <h2 id="demo-dialog-title">{site.demoDialog.title}</h2>
            <p>{site.demoDialog.description}</p>
            {submissionStatus === 'success' ? (
              <p className="form-status" role="status">
                {site.demoDialog.submitted}
              </p>
            ) : (
              <form onSubmit={submitDemo}>
                <input
                  className="honeypot"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <label>
                  {site.demoDialog.fields.name}
                  <input name="name" type="text" autoComplete="name" required />
                  {validationErrors.name && <small role="alert">{validationErrors.name}</small>}
                </label>
                <label>
                  {site.demoDialog.fields.whatsapp}
                  <input name="whatsapp" type="tel" autoComplete="tel" required />
                  {validationErrors.whatsapp && <small role="alert">{validationErrors.whatsapp}</small>}
                </label>
                <label>
                  {site.demoDialog.fields.businessType}
                  <select name="businessType" required defaultValue="">
                    <option value="" disabled>Choose a business type</option>
                    {[...site.whoWeHelp, 'Other'].map((businessType) => (
                      <option key={businessType} value={businessType}>{businessType}</option>
                    ))}
                  </select>
                  {validationErrors.businessType && <small role="alert">{validationErrors.businessType}</small>}
                </label>
                <label>
                  {site.demoDialog.fields.challenge}
                  <textarea name="challenge" rows={3} />
                </label>
                {validationErrors.form && (
                  <p className="form-status form-status--error" role="alert">
                    {validationErrors.form}
                  </p>
                )}
                {submissionStatus === 'error' && (
                  <p className="form-status form-status--error" role="alert">
                    {site.demoDialog.submitError}{' '}
                    <a href={getWhatsAppUrl()} target="_blank" rel="noreferrer">
                      {site.demoDialog.whatsappFallback}
                    </a>
                  </p>
                )}
                <button
                  className="key-button dialog-submit"
                  type="submit"
                  disabled={submissionStatus === 'submitting'}
                >
                  {submissionStatus === 'submitting'
                    ? site.demoDialog.submitting
                    : site.config.bookingUrl
                      ? site.demoDialog.continueToBooking
                      : site.demoDialog.continueToWhatsApp}
                  <ArrowIcon />
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Home() {
  const root = useRef<HTMLDivElement>(null)
  const [demoOpen, setDemoOpen] = useState(false)
  const [submissionStatus, setSubmissionStatus] =
    useState<DemoSubmissionStatus>('idle')
  const [introMounted, setIntroMounted] = useState(false)
  const [appRoot, setAppRoot] = useState<HTMLElement | null>(null)
  const closeDemo = useCallback(() => setDemoOpen(false), [])

  useEffect(() => {
    setAppRoot(root.current)
    if (document.documentElement.dataset.intro === 'pending') {
      setIntroMounted(true)
    }
    if (window.location.hash) {
      window.setTimeout(() => {
        document.querySelector(window.location.hash)?.scrollIntoView()
      }, 100)
    }
  }, [])

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
          gsap.fromTo(
            element,
            { y: motionTokens.revealDistance, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: motionTokens.revealDuration,
              ease: motionTokens.revealEase,
              scrollTrigger: {
                trigger: element,
                start: 'top 86%',
                once: true,
              },
            },
          )
        })
      })
      return () => media.revert()
    },
    { scope: root },
  )

  useLenisScroll()

  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  useEffect(() => {
    const openDialog = () => {
      setSubmissionStatus('idle')
      setDemoOpen(true)
    }
    window.addEventListener('36project:open-demo', openDialog)
    trackPageView(window.location.pathname)
    return () => {
      window.removeEventListener('36project:open-demo', openDialog)
    }
  }, [])

  return (
    <>
      <Seo page={pages.home} />
      {introMounted && (
        <Suspense fallback={null}>
          <Intro appRoot={appRoot} />
        </Suspense>
      )}
      <div ref={root} className="site-shell">
        <a className="skip-link" href="#main">
          {site.ui.skipToContent}
        </a>
        <Header />
        <main id="main">
          <Hero />
          <Solutions />
          <Approach />
          <WhyUs />
          <Process />
          <About />
          <Testimonials />
          <Faq />
          <Contact />
        </main>
        <Footer />
        <MobileCtaBar />
        <ConsentBanner />
        <DemoDialog
          open={demoOpen}
          onClose={closeDemo}
          submissionStatus={submissionStatus}
          setSubmissionStatus={setSubmissionStatus}
        />
      </div>
    </>
  )
}

export default function App() {
  return <Home />
}
