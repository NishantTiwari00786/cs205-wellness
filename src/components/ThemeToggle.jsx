import { useState } from 'react'
import { setTheme } from '../utils/theme'

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  return (
    <button
      onClick={() => {
        setTheme(dark ? 'light' : 'dark')
        setDark(!dark)
      }}
      aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
      className="shrink-0 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 shadow hover:bg-gray-50 dark:hover:bg-gray-700"
    >
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}

export default ThemeToggle
