export function TearCurtain() {
  const seed = 36
  const points = Array.from({ length: 31 }, (_, index) => {
    const x = index * 40
    const y = 8 + ((seed * (index + 3) * 17) % 13)
    return `${x},${y}`
  }).join(' ')

  return (
    <div className="intro-tear" aria-hidden="true">
      <div className="intro-tear-ink" />
      <svg className="intro-tear-edge" viewBox="0 0 1200 28" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <polygon points={`0,28 ${points} 1200,28`} />
      </svg>
      <div className="intro-tear-perforations" />
    </div>
  )
}
