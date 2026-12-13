import { useSyncExternalStore } from 'react'

export type IntroPhase = 'off' | 'pending' | 'playing' | 'handoff' | 'done' | 'skipped'

type IntroState = {
  phase: IntroPhase
  setPhase: (phase: IntroPhase) => void
}

const initialPhase: IntroPhase =
  typeof document !== 'undefined' &&
  document.documentElement.dataset.intro === 'pending'
    ? 'pending'
    : 'off'

let state: IntroState = {
  phase: initialPhase,
  setPhase: (phase) => {
    state = { ...state, phase }
    listeners.forEach((listener) => listener())
  },
}

const listeners = new Set<() => void>()

export function useIntroStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useIntro() {
  return useIntroStore()
}

function getSnapshot() {
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
