/**
 * GlobePin — animated globe widget centred on South Asia.
 *
 * Projection: equirectangular, centre 80°E / 20°N, scale 1.42 px/°
 * ViewBox 200×200, globe circle r=88 at (100,100).
 *
 * Visible window: lon ≈ 18°E–142°E, lat ≈ -42°N–62°N
 * Covers: Europe (partial), Arabia, East Africa, all of Asia, SE Asia.
 *
 * Animation:
 *   0–1.4s  globe spins
 *   1.4–2.2s zooms toward India, land brightens
 *   2.2–3.6s pin drops on Raipur with ripple
 */

import { useEffect, useRef, useState } from 'react'

const MAPS_URL = 'https://maps.app.goo.gl/tLmtdHui7YJg1WoSA'

const CX_LON = 80
const CX_LAT = 20
const SCALE  = 1.42

function px(lon: number, lat: number): [number, number] {
  return [
    100 + (lon - CX_LON) * SCALE,
    100 - (lat - CX_LAT) * SCALE,
  ]
}
function pt(lon: number, lat: number) {
  const [x, y] = px(lon, lat)
  return `${x.toFixed(1)},${y.toFixed(1)}`
}
function L(lon: number, lat: number) { return `L ${pt(lon, lat)} ` }
function M(lon: number, lat: number) { return `M ${pt(lon, lat)} ` }

// ── INDIA ──────────────────────────────────────────────────────────────
const INDIA =
  M(68.2,23.6)+L(68.0,22.0)+L(69.0,20.5)+L(70.0,20.8)+L(70.5,22.0)+
  L(72.0,21.5)+L(72.8,19.0)+L(73.2,17.5)+L(74.0,15.5)+L(74.5,13.0)+
  L(76.5,11.0)+L(77.0,8.3)+L(78.5,9.5)+L(79.5,10.5)+L(80.2,12.0)+
  L(80.3,13.5)+L(80.0,15.0)+L(80.5,16.5)+L(81.5,17.5)+L(82.5,18.5)+
  L(83.5,19.5)+L(85.0,20.5)+L(86.5,21.5)+L(87.5,22.0)+L(88.5,22.5)+
  L(89.0,22.0)+L(88.0,24.0)+L(88.5,25.0)+L(89.5,26.0)+L(90.0,26.5)+
  L(91.5,26.0)+L(92.0,24.5)+L(93.0,24.5)+L(94.0,25.5)+L(95.0,27.5)+
  L(96.5,27.5)+L(97.5,28.0)+L(97.0,24.0)+L(92.5,22.5)+L(92.0,23.5)+
  L(91.5,23.0)+L(90.5,22.5)+L(89.5,22.0)+L(88.0,27.5)+L(84.5,28.5)+
  L(80.5,29.5)+L(78.0,30.5)+L(76.5,31.0)+L(74.5,31.5)+L(73.5,29.5)+
  L(70.5,27.5)+L(68.5,24.5)+L(68.2,23.6)+'Z'

const SRI_LANKA =
  M(80.0,9.8)+L(80.5,9.0)+L(81.0,8.4)+L(81.8,7.5)+
  L(81.9,8.5)+L(81.5,9.5)+L(80.5,10.0)+L(80.0,9.8)+'Z'

// ── PAKISTAN ───────────────────────────────────────────────────────────
const PAKISTAN =
  M(61.5,24.5)+L(62.5,23.5)+L(63.5,25.0)+L(64.5,26.5)+L(66.5,25.0)+
  L(68.2,23.6)+L(68.5,24.5)+L(70.5,27.5)+L(73.5,29.5)+L(74.5,31.5)+
  L(73.0,33.5)+L(71.0,34.5)+L(70.0,33.0)+L(68.5,31.0)+L(66.5,30.5)+
  L(64.0,29.5)+L(62.0,27.5)+L(61.5,24.5)+'Z'

// ── BANGLADESH ─────────────────────────────────────────────────────────
const BANGLADESH =
  M(88.5,22.5)+L(89.0,22.0)+L(90.5,22.5)+L(91.5,23.0)+
  L(92.0,23.5)+L(92.5,22.5)+L(91.5,21.5)+L(89.0,21.5)+L(88.5,22.5)+'Z'

// ── NEPAL / BHUTAN ─────────────────────────────────────────────────────
const NEPAL_BHUTAN =
  M(80.5,29.5)+L(84.5,28.5)+L(88.0,27.5)+L(91.5,27.0)+
  L(92.0,27.5)+L(89.5,28.5)+L(84.5,29.5)+L(80.5,30.5)+'Z'

// ── AFGHANISTAN ────────────────────────────────────────────────────────
const AFGHANISTAN =
  M(61.5,35.5)+L(63.0,35.5)+L(65.0,37.5)+L(67.0,37.5)+L(69.5,37.0)+
  L(71.0,38.5)+L(74.5,37.5)+L(74.5,36.5)+L(72.5,36.0)+L(71.0,34.5)+
  L(68.5,31.0)+L(66.5,30.5)+L(64.0,29.5)+L(62.0,27.5)+L(60.5,29.5)+
  L(60.0,32.5)+L(60.5,34.0)+L(61.5,35.5)+'Z'

// ── IRAN ───────────────────────────────────────────────────────────────
const IRAN =
  M(44.0,39.5)+L(46.5,39.0)+L(48.0,38.5)+L(50.0,37.5)+L(53.5,37.0)+
  L(55.5,37.5)+L(58.0,37.5)+L(60.5,34.0)+L(60.0,32.5)+L(60.5,29.5)+
  L(62.0,27.5)+L(61.5,24.5)+L(58.0,22.5)+L(56.5,24.0)+L(55.0,25.5)+
  L(52.5,26.5)+L(50.0,27.5)+L(48.5,27.5)+L(46.5,30.5)+L(45.5,31.5)+
  L(44.5,33.0)+L(44.0,35.0)+L(44.5,37.5)+L(44.0,39.5)+'Z'

// ── ARABIAN PENINSULA (Saudi, UAE, Oman, Yemen) ────────────────────────
const ARABIA =
  M(37.0,29.5)+L(39.0,22.0)+L(43.0,16.0)+L(45.0,12.5)+L(45.5,11.0)+
  L(49.0,11.5)+L(51.5,12.5)+L(53.5,16.5)+L(56.5,20.5)+L(58.5,21.0)+
  L(59.5,22.5)+L(58.0,22.5)+L(55.0,25.5)+L(56.5,24.0)+L(58.0,22.5)+
  L(55.0,25.5)+L(52.5,26.5)+L(50.0,27.5)+L(48.5,27.5)+L(46.5,30.5)+
  L(44.0,32.0)+L(41.5,31.0)+L(39.5,32.0)+L(37.5,31.0)+L(37.0,29.5)+'Z'

// ── TURKEY + CAUCASUS (blob) ───────────────────────────────────────────
const TURKEY =
  M(26.0,42.0)+L(29.0,41.0)+L(32.0,41.5)+L(36.0,42.0)+L(38.5,37.0)+
  L(36.5,36.5)+L(36.0,36.0)+L(32.5,36.5)+L(28.5,37.0)+L(26.5,38.5)+
  L(26.0,40.0)+L(26.0,42.0)+'Z'

// ── CAUCASUS / IRAN NORTH ──────────────────────────────────────────────
const CAUCASUS =
  M(38.5,37.0)+L(40.5,38.5)+L(42.0,41.5)+L(44.0,43.5)+L(46.0,43.0)+
  L(48.0,41.5)+L(50.0,40.5)+L(50.0,37.5)+L(48.0,38.5)+L(46.5,39.0)+
  L(44.0,39.5)+L(44.0,37.5)+L(44.5,35.0)+L(44.0,33.0)+L(42.5,34.0)+
  L(40.5,36.5)+L(38.5,37.0)+'Z'

// ── EUROPE PARTIAL (Balkans → Iberia edge) ─────────────────────────────
// Only the eastern half shows on this globe; clipped by circle anyway
const EUROPE =
  M(14.0,54.0)+L(18.0,54.5)+L(22.0,56.0)+L(24.0,60.0)+L(28.0,62.0)+
  L(30.0,60.0)+L(28.5,55.0)+L(32.0,52.0)+L(32.0,47.0)+L(30.0,46.0)+
  L(28.0,48.0)+L(26.0,48.5)+L(24.0,47.5)+L(22.0,48.0)+L(20.0,49.0)+
  L(18.0,50.5)+L(16.0,51.0)+L(14.5,53.0)+L(14.0,54.0)+'Z'

const EUROPE2 = // Iberian + France stub — mostly clipped but adds land texture
  M(18.0,54.5)+L(22.0,53.5)+L(26.0,54.0)+L(30.0,56.0)+
  L(26.0,52.0)+L(22.0,51.0)+L(18.0,52.0)+L(18.0,54.5)+'Z'

const BALKANS =
  M(14.0,46.0)+L(16.0,46.5)+L(18.0,45.5)+L(20.0,44.5)+L(22.0,44.0)+
  L(24.0,42.0)+L(26.0,42.0)+L(28.5,43.5)+L(30.0,43.0)+L(28.5,37.0)+
  L(26.0,38.5)+L(22.0,37.5)+L(20.0,38.5)+L(18.5,40.5)+L(16.0,43.5)+
  L(14.0,46.0)+'Z'

// ── RUSSIA / CENTRAL ASIA ──────────────────────────────────────────────
const CENTRAL_ASIA = // Kazakhstan, Uzbekistan, Turkmenistan blob
  M(50.0,40.5)+L(52.5,42.5)+L(55.5,43.0)+L(59.0,42.5)+L(63.0,41.0)+
  L(65.0,41.5)+L(67.0,40.5)+L(68.5,38.5)+L(66.5,38.0)+L(63.5,38.5)+
  L(60.5,36.5)+L(58.0,37.5)+L(55.5,37.5)+L(53.5,37.0)+L(50.0,37.5)+
  L(50.0,40.5)+'Z'

const RUSSIA_SOUTH = // South Russia / Kazakhstan north
  M(50.0,40.5)+L(52.5,42.5)+L(55.0,45.0)+L(57.0,47.5)+L(60.0,50.0)+
  L(65.0,52.0)+L(68.0,54.0)+L(72.0,55.0)+L(75.5,54.5)+L(78.0,53.0)+
  L(80.0,51.0)+L(82.5,50.5)+L(84.0,52.0)+L(87.0,53.5)+L(90.0,55.0)+
  L(90.0,52.0)+L(85.0,49.5)+L(82.0,47.0)+L(78.0,48.5)+L(74.0,48.0)+
  L(70.0,47.0)+L(65.0,46.0)+L(63.0,41.0)+L(59.0,42.5)+L(55.5,43.0)+
  L(52.5,42.5)+L(50.0,40.5)+'Z'

// ── CHINA ──────────────────────────────────────────────────────────────
const CHINA =
  M(97.5,28.0)+L(96.5,27.5)+L(95.0,27.5)+L(94.0,25.5)+L(93.0,24.5)+
  L(98.0,22.0)+L(100.5,21.5)+L(102.5,22.5)+L(104.0,22.0)+L(106.5,22.5)+
  L(108.0,21.5)+L(110.0,20.5)+L(111.0,21.5)+L(113.5,22.5)+L(114.5,22.5)+
  L(117.0,24.0)+L(120.0,25.0)+L(122.0,27.0)+L(121.5,29.5)+L(121.0,32.0)+
  L(119.5,34.5)+L(118.0,37.5)+L(119.0,40.5)+L(117.5,42.5)+L(115.0,43.5)+
  L(112.0,44.0)+L(109.0,43.5)+L(106.0,42.5)+L(103.0,42.0)+L(100.0,42.5)+
  L(97.0,42.5)+L(94.0,41.5)+L(90.5,42.5)+L(87.5,41.5)+L(85.0,42.5)+
  L(82.5,45.0)+L(80.0,44.5)+L(80.0,42.0)+L(79.0,40.0)+L(76.0,40.5)+
  L(74.5,37.5)+L(74.5,36.5)+L(72.5,36.0)+L(71.0,34.5)+L(74.5,31.5)+
  L(76.5,31.0)+L(78.0,30.5)+L(80.5,29.5)+L(84.5,28.5)+L(88.0,27.5)+
  L(89.5,27.5)+L(91.5,27.0)+L(92.0,27.5)+L(94.0,28.0)+L(97.5,28.0)+'Z'

// ── SE ASIA (Myanmar, Thailand, Vietnam, Malaysia stub) ────────────────
const SE_ASIA =
  M(92.5,22.5)+L(97.0,24.0)+L(97.5,28.0)+L(98.5,27.0)+L(99.0,25.0)+
  L(100.5,21.5)+L(98.0,22.0)+L(93.0,24.5)+L(92.5,22.5)+'Z'

const INDOCHINA = // Thailand, Vietnam, Cambodia, Laos
  M(100.5,21.5)+L(102.5,22.5)+L(104.0,22.0)+L(106.5,22.5)+L(108.0,21.5)+
  L(108.5,19.0)+L(107.5,17.5)+L(108.0,15.5)+L(107.5,13.0)+L(106.0,10.5)+
  L(104.0,10.0)+L(103.0,11.5)+L(102.0,13.0)+L(100.5,13.5)+L(99.5,11.5)+
  L(98.5,10.0)+L(98.0,8.5)+L(100.0,6.5)+L(102.0,6.0)+L(103.5,7.5)+
  L(104.5,9.5)+L(105.0,12.0)+L(106.5,14.0)+L(107.0,16.0)+L(106.5,18.5)+
  L(105.5,20.5)+L(103.5,20.5)+L(102.0,19.5)+L(100.5,21.5)+'Z'

const MALAY_PENINSULA =
  M(100.0,6.5)+L(100.5,5.0)+L(101.5,3.5)+L(103.5,1.5)+L(104.0,2.5)+
  L(103.5,4.0)+L(102.5,5.5)+L(101.5,6.5)+L(100.0,6.5)+'Z'

// ── EAST AFRICA (Somalia, Kenya, Tanzania stub) ────────────────────────
const EAST_AFRICA =
  M(42.0,12.0)+L(45.0,12.5)+L(45.5,11.0)+L(49.0,11.5)+L(51.5,12.5)+
  L(51.0,10.5)+L(51.5,8.0)+L(50.5,5.5)+L(48.0,3.5)+L(45.5,2.0)+
  L(44.5,-0.5)+L(42.0,-2.0)+L(40.5,-4.0)+L(38.5,-6.0)+L(36.5,-5.0)+
  L(35.0,-4.0)+L(34.5,0.5)+L(34.0,4.0)+L(36.0,5.5)+L(38.0,8.0)+
  L(39.5,9.5)+L(41.5,11.0)+L(42.0,12.0)+'Z'

// ── ARABIAN SEA ISLANDS / Maldives stub ───────────────────────────────
// (omitted — too small at this scale)

// ── JAPAN ──────────────────────────────────────────────────────────────
const JAPAN =
  M(130.5,31.5)+L(131.5,33.5)+L(132.5,34.0)+L(133.5,34.5)+
  L(135.0,35.5)+L(136.5,36.5)+L(137.5,37.0)+L(138.5,38.5)+
  L(139.5,40.0)+L(141.0,41.5)+L(141.5,40.0)+L(141.0,38.5)+
  L(140.0,37.0)+L(138.5,36.0)+L(137.0,35.5)+L(135.5,34.5)+
  L(134.0,33.5)+L(132.5,33.0)+L(131.0,32.0)+L(130.5,31.5)+'Z'

const KYUSHU_SHIKOKU =
  M(129.5,33.0)+L(130.5,31.5)+L(131.0,32.0)+L(130.5,33.5)+L(129.5,33.0)+'Z'

// ── KOREAN PENINSULA ───────────────────────────────────────────────────
const KOREA =
  M(125.0,38.0)+L(126.5,37.5)+L(127.5,36.0)+L(128.5,35.5)+
  L(129.5,35.0)+L(129.0,37.0)+L(128.0,38.5)+L(126.0,39.5)+
  L(125.5,40.5)+L(124.5,40.0)+L(125.0,38.0)+'Z'

// ── PHILIPPINES (Luzon blob) ───────────────────────────────────────────
const PHILIPPINES =
  M(119.0,16.5)+L(120.0,18.5)+L(121.5,18.0)+L(122.5,17.0)+
  L(122.0,15.5)+L(121.5,14.5)+L(120.5,14.0)+L(119.5,15.5)+L(119.0,16.5)+'Z'

// ── INDONESIA (Sumatra + Java stubs) ──────────────────────────────────
const SUMATRA =
  M(95.0,5.5)+L(97.5,5.0)+L(100.5,3.5)+L(103.0,1.0)+L(104.5,1.5)+
  L(106.0,2.5)+L(105.5,4.0)+L(103.5,5.5)+L(100.5,6.5)+L(98.5,4.5)+
  L(96.5,5.0)+L(95.0,5.5)+'Z'

const JAVA =
  M(106.0,-6.0)+L(107.5,-6.5)+L(109.5,-7.0)+L(111.0,-7.5)+
  L(112.5,-7.5)+L(111.5,-8.0)+L(109.5,-7.8)+L(107.5,-7.0)+
  L(106.5,-6.5)+L(106.0,-6.0)+'Z'

// ── ARABIAN PENINSULA DETAIL ───────────────────────────────────────────
const ARABIA_DETAIL =
  M(55.0,25.5)+L(56.5,24.0)+L(58.0,22.5)+L(59.5,22.5)+L(58.5,21.0)+
  L(56.5,20.5)+L(53.5,16.5)+L(51.5,12.5)+L(49.0,11.5)+L(45.5,11.0)+
  L(43.0,16.0)+L(39.0,22.0)+L(37.0,29.5)+L(37.5,31.0)+L(39.5,32.0)+
  L(41.5,31.0)+L(44.0,32.0)+L(46.5,30.5)+L(48.5,27.5)+L(50.0,27.5)+
  L(52.5,26.5)+L(55.0,25.5)+'Z'

// Raipur
const [RAIPUR_X, RAIPUR_Y] = px(81.6, 21.2)

export function GlobePin() {
  const ref = useRef<HTMLAnchorElement>(null)
  const [phase, setPhase] = useState<'spin' | 'zoom' | 'pin' | 'done'>('spin')
  const reduced = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (reduced.current) { setPhase('done'); return }
    const t1 = setTimeout(() => setPhase('zoom'), 1400)
    const t2 = setTimeout(() => setPhase('pin'),  2200)
    const t3 = setTimeout(() => setPhase('done'), 3600)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  const isZoomed = phase === 'zoom' || phase === 'pin' || phase === 'done'
  const showPin  = phase === 'pin'  || phase === 'done'

  const nb = `globe-neighbour${isZoomed ? ' globe-neighbour--lit' : ''}`
  const ind = `globe-india${isZoomed ? ' globe-india--lit' : ''}`
  const far = `globe-far${isZoomed ? ' globe-far--lit' : ''}`

  return (
    <a
      ref={ref}
      href={MAPS_URL}
      target="_blank"
      rel="noreferrer noopener"
      className={`globe-pin-wrap globe-pin--${phase}`}
      aria-label="View 36 Project office location on Google Maps — Raipur, India"
    >
      <svg className="globe-svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="globe-clip">
            <circle cx="100" cy="100" r="88" />
          </clipPath>
        </defs>

        {/* Ocean */}
        <circle cx="100" cy="100" r="88" className="globe-ocean" />

        {/* Graticule — latitude rings */}
        {[-20, 0, 20, 40, 60].map((lat) => {
          const y  = 100 - (lat - CX_LAT) * SCALE
          const dy = y - 100
          const rx = Math.sqrt(Math.max(0, 88 * 88 - dy * dy))
          return <ellipse key={lat} cx="100" cy={y} rx={rx} ry={rx * 0.14} className="globe-graticule" />
        })}

        {/* Longitude arcs */}
        <g className={`globe-longitudes${isZoomed ? ' globe-longitudes--stop' : ''}`}>
          {[0, 45, 90, 135].map((angle) => (
            <ellipse key={angle} cx="100" cy="100" rx="16" ry="88"
              className="globe-graticule"
              style={{ transform: `rotate(${angle}deg)`, transformOrigin: '100px 100px' }} />
          ))}
        </g>

        <g clipPath="url(#globe-clip)">
          {/* Far landmasses — faintest */}
          <path d={EUROPE}          className={far} />
          <path d={EUROPE2}         className={far} />
          <path d={BALKANS}         className={far} />
          <path d={RUSSIA_SOUTH}    className={far} />
          <path d={EAST_AFRICA}     className={far} />
          <path d={JAPAN}           className={far} />
          <path d={KYUSHU_SHIKOKU}  className={far} />
          <path d={KOREA}           className={far} />
          <path d={PHILIPPINES}     className={far} />
          <path d={SUMATRA}         className={far} />
          <path d={JAVA}            className={far} />
          <path d={MALAY_PENINSULA} className={far} />
          <path d={INDOCHINA}       className={far} />

          {/* Mid-distance — Arabia, Iran, Central Asia, China, SE Asia */}
          <path d={ARABIA_DETAIL}   className={nb} />
          <path d={TURKEY}          className={nb} />
          <path d={CAUCASUS}        className={nb} />
          <path d={IRAN}            className={nb} />
          <path d={CENTRAL_ASIA}    className={nb} />
          <path d={CHINA}           className={nb} />
          <path d={SE_ASIA}         className={nb} />

          {/* Close neighbours */}
          <path d={AFGHANISTAN}     className={nb} />
          <path d={PAKISTAN}        className={nb} />
          <path d={BANGLADESH}      className={nb} />
          <path d={NEPAL_BHUTAN}    className={nb} />

          {/* India — hero */}
          <path d={INDIA}           className={ind} />
          <path d={SRI_LANKA}       className={ind} />
        </g>

        {/* Globe rim */}
        <circle cx="100" cy="100" r="88" className="globe-rim" />

        {/* Raipur crosshair */}
        <circle cx={RAIPUR_X} cy={RAIPUR_Y} r="2.5"
          className={`globe-target${isZoomed ? ' globe-target--show' : ''}`} />

        {/* Pin + ripples */}
        {showPin && (
          <g className="globe-pin-group">
            <circle cx={RAIPUR_X} cy={RAIPUR_Y} r="5"  className="globe-ripple globe-ripple--1" />
            <circle cx={RAIPUR_X} cy={RAIPUR_Y} r="9"  className="globe-ripple globe-ripple--2" />
            <circle cx={RAIPUR_X} cy={RAIPUR_Y} r="13" className="globe-ripple globe-ripple--3" />
            <g className="globe-pin-drop">
              <circle cx={RAIPUR_X} cy={RAIPUR_Y - 13} r="6" className="globe-pin-head" />
              <line x1={RAIPUR_X} y1={RAIPUR_Y - 7} x2={RAIPUR_X} y2={RAIPUR_Y} className="globe-pin-stem" />
            </g>
          </g>
        )}
      </svg>

      <span className={`globe-label${showPin ? ' globe-label--show' : ''}`}>
        <span className="globe-label-city">Raipur, India</span>
        <span className="globe-label-cta">View on Maps ↗</span>
      </span>
    </a>
  )
}
