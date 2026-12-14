import { useCallback, useEffect, useState } from 'react'

// theme follows the system until the visitor picks one, then the pick is remembered
// index.html sets data-theme before first paint so there is no flash
const KEY = 'theme_pick'

function system_theme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function saved_theme() {
  try { return localStorage.getItem(KEY) } catch { return null }
}

export function use_theme() {
  const [theme, set_theme] = useState(() => document.documentElement.dataset.theme || saved_theme() || system_theme())

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // keep following the system while the visitor hasn't picked
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on_change = () => { if (!saved_theme()) set_theme(system_theme()) }
    mq.addEventListener('change', on_change)
    return () => mq.removeEventListener('change', on_change)
  }, [])

  const flip_theme = useCallback(() => {
    set_theme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(KEY, next) } catch { /* private mode: pick lasts for this visit */ }
      return next
    })
  }, [])

  return [theme, flip_theme]
}
