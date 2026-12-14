import { useEffect, useRef, useState } from 'react'
import { use_theme } from '../hooks/use_theme.js'

const nav_links = [
  ['#results', 'Results'],
  ['#work', 'Projects'],
  ['#contact', 'Contact'],
]

export default function NavBar() {
  const [menu_open, set_menu_open] = useState(false)
  const [theme, flip_theme] = use_theme()
  const menu_btn = useRef(null)

  // escape closes the phone menu and hands focus back to its button
  useEffect(() => {
    if (!menu_open) return
    const on_key = (e) => {
      if (e.key === 'Escape') {
        set_menu_open(false)
        menu_btn.current?.focus()
      }
    }
    document.addEventListener('keydown', on_key)
    return () => document.removeEventListener('keydown', on_key)
  }, [menu_open])

  const is_dark = theme === 'dark'

  return (
    <header className="top_bar">
      <nav className="top_nav" aria-label="Main">
        <a href="#top" className="brand_mark">Pratyush Raj</a>
        <div className="nav_right">
          <button
            ref={menu_btn}
            type="button"
            className="menu_btn"
            aria-expanded={menu_open}
            aria-controls="nav_links"
            onClick={() => set_menu_open((o) => !o)}
          >
            Menu
          </button>
          <div id="nav_links" className={menu_open ? 'nav_links links_open' : 'nav_links'}>
            {nav_links.map(([href, txt]) => (
              <a key={href} href={href} onClick={() => set_menu_open(false)}>{txt}</a>
            ))}
          </div>
          <button
            type="button"
            className="theme_btn"
            aria-label={is_dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={flip_theme}
          >
            {is_dark ? 'Light' : 'Dark'}
          </button>
        </div>
      </nav>
    </header>
  )
}
