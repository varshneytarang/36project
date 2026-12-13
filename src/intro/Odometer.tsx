export function Odometer() {
  const digits = Array.from({ length: 11 }, (_, index) => index % 10)

  return (
    <div className="intro-odometer" aria-hidden="true">
      {[0, 1].map((column) => (
        <div className="intro-odometer-column" key={column}>
          <div className="intro-odometer-stack">
            {digits.map((digit, index) => (
              <span className="intro-odometer-cell" key={`${column}-${index}`}>
                {digit}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
