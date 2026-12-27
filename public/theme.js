// Shared by both entry points. Set the colour scheme before loading CSS.
;(() => {
  const key = 'careerhub:theme:1'
  const listeners = new Set()
  function read() {
    try {
      const stored = localStorage.getItem(key)
      if (stored === 'dark' || stored === 'light') return stored
      // Migrate the existing CareerHub preference without modifying workspace data.
      const workspace = JSON.parse(localStorage.getItem('careerhub:workspace:1'))
      return workspace?.theme === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  }
  let current = read()
  document.documentElement.dataset.theme = current
  function apply(theme) {
    if (current === theme) return
    current = theme
    document.documentElement.dataset.theme = current
    listeners.forEach(notify => notify())
  }
  window.careerTheme = {
    get: () => current,
    set(theme) {
      if (theme !== 'dark' && theme !== 'light') return
      try {
        localStorage.setItem(key, theme)
      } catch {
        // The switch still works in memory when storage is disabled.
      }
      apply(theme)
    },
    subscribe(notify) {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(read())
  })
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(read())
  })
})()
