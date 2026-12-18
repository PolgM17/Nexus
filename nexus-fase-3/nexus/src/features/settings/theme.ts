import { useEffect } from 'react'
import type { Accent, Theme } from './api'

const CACHE_KEY = 'nexus:appearance'

type Appearance = { theme: Theme; accent: Accent }

export function readCachedAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) return JSON.parse(raw) as Appearance
  } catch {
    /* almacenamiento no disponible */
  }
  return { theme: 'system', accent: 'indigo' }
}

export function applyAppearance({ theme, accent }: Appearance) {
  const root = document.documentElement
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  root.classList.toggle('dark', dark)
  root.dataset.accent = accent
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f0f11' : '#fcfcfc')
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ theme, accent }))
  } catch {
    /* ignorar */
  }
}

/** Aplica tema/acento y reacciona a cambios del sistema cuando el tema es "system". */
export function useApplyAppearance(appearance: Appearance | undefined) {
  useEffect(() => {
    if (!appearance) return
    applyAppearance(appearance)
    if (appearance.theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyAppearance(appearance)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [appearance?.theme, appearance?.accent]) // eslint-disable-line react-hooks/exhaustive-deps
}
