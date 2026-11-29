// Keeps typed changes from being lost when a form is left.
import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router'

/**
 * Wraps closing a form. With unsaved changes it asks first, going back closes the
 * form instead of leaving the page, and reloading asks the browser to confirm.
 */
export function useFormGuard(dirty: boolean, onClose: () => void) {
  const [requested, setRequested] = useState(false)
  // Only the back and forward buttons are held; the app's own links still work.
  const blocker = useBlocker(({ historyAction }) => historyAction === 'POP')
  const wentBack = blocker.state === 'blocked'

  // Going back with nothing typed simply closes the form.
  useEffect(() => {
    if (blocker.state !== 'blocked' || dirty) return
    blocker.reset()
    onClose()
  }, [blocker, dirty, onClose])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function stopAsking() {
    setRequested(false)
    if (blocker.state === 'blocked') blocker.reset()
  }

  return {
    requestClose: () => {
      if (dirty) setRequested(true)
      else onClose()
    },
    asking: dirty && (requested || wentBack),
    keepEditing: stopAsking,
    discard: () => {
      stopAsking()
      onClose()
    },
  }
}
