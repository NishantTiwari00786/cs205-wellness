const STORAGE_KEY = 'theme'

const applyTheme = (theme) => document.documentElement.classList.toggle('dark', theme === 'dark')

// Use the saved choice if there is one, otherwise follow the system setting.
export function initTheme() {
  let saved = null
  try {
    saved = localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage unavailable (e.g. some private modes): fall back to the system setting.
  }
  applyTheme(saved ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
}

export function setTheme(theme) {
  applyTheme(theme)
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // The theme still applies; it just won't be remembered next visit.
  }
}
