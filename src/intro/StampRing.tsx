export function StampRing() {
  const text = 'INCUBATED AT IIIT NAYA RAIPUR · AI-FIRST TECH & AUTOMATION STUDIO · '
  const radius = 240

  return (
    <svg
      className="intro-stamp-ring"
      viewBox="-300 -300 600 600"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <circle className="intro-ring-outer" r="286" />
      <circle className="intro-ring-inner" r="270" />
      <circle className="intro-ring-pulse" r="286" />
      <g className="intro-ring-text">
        {Array.from(text).map((character, index) => {
          const angle = (index / text.length) * 360
          return (
            <text
              key={`${character}-${index}`}
              x="0"
              y={-radius}
              textAnchor="middle"
              transform={`rotate(${angle})`}
              fontSize="14"
            >
              {character}
            </text>
          )
        })}
      </g>
    </svg>
  )
}
