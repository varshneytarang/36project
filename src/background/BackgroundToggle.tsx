import { useSyncExternalStore } from 'react'
import { readBackgroundPreference } from './useBackgroundLoad'

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener('36project:bg-toggle', callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener('36project:bg-toggle', callback)
  }
}

function getServerSnapshot() {
  return true
}

export function BackgroundToggle() {
  const enabled = useSyncExternalStore(
    subscribe,
    readBackgroundPreference,
    getServerSnapshot,
  )

  function toggle() {
    const next = !enabled
    try {
      localStorage.setItem('36p-bg', next ? 'on' : 'off')
    } catch (error) {
      console.error('Could not save the particle background preference', error)
    }
    window.dispatchEvent(new Event('36project:bg-toggle'))
  }

  return (
    <button
      type="button"
      className="sound-toggle background-toggle"
      aria-label={`Particles: ${enabled ? 'on' : 'off'}`}
      aria-pressed={enabled}
      onClick={toggle}
      style={{
        position: 'absolute',
        right: 0,
        bottom: 'calc(100% + 0.75rem)',
        minWidth: '8.5rem',
        justifyContent: 'flex-end',
        whiteSpace: 'nowrap',
      }}
    >
      Particles: {enabled ? 'on' : 'off'}
    </button>
  )
}
