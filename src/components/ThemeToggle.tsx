import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'

export const THEME_BOOTSTRAP = `(() => {
  let theme = 'light';
  try {
    if (localStorage.getItem('theme') === 'dark') theme = 'dark';
  } catch {}
  document.documentElement.dataset.theme = theme;
})();`

function updateDocumentTheme(dark: boolean): void {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#111b2b' : '#f7f9fc')
}

export function ThemeToggle(): ReactElement {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const savedDark = document.documentElement.dataset.theme === 'dark'
    setDark(savedDark)
    updateDocumentTheme(savedDark)
  }, [])

  function toggleTheme(): void {
    const nextDark = !dark
    const theme = nextDark ? 'dark' : 'light'
    setDark(nextDark)
    updateDocumentTheme(nextDark)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // The control still works when browser storage is blocked.
    }
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </>
        ) : (
          <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
        )}
      </svg>
    </button>
  )
}
