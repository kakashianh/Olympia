import { useEffect } from 'react'

// Blocks the usual DevTools entry points: context menu, F12,
// Ctrl/Cmd + Shift + I/J/C, Ctrl/Cmd + U (view source) and Ctrl/Cmd + S.
export default function useDevtoolsGuard() {
  useEffect(() => {
    const blockMenu = (event) => event.preventDefault()

    const blockKeys = (event) => {
      const key = (event.key || '').toLowerCase()
      const withCtrl = event.ctrlKey || event.metaKey
      const devtoolsCombo = withCtrl && event.shiftKey && ['i', 'j', 'c', 'k'].includes(key)
      const viewSource = withCtrl && key === 'u'
      const savePage = withCtrl && key === 's'
      const f12 = key === 'f12'

      if (devtoolsCombo || viewSource || savePage || f12) {
        event.preventDefault()
        event.stopPropagation()
        return false
      }
      return true
    }

    document.addEventListener('contextmenu', blockMenu)
    document.addEventListener('keydown', blockKeys, true)

    return () => {
      document.removeEventListener('contextmenu', blockMenu)
      document.removeEventListener('keydown', blockKeys, true)
    }
  }, [])
}
