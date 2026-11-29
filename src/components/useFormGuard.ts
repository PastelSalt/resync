// Keeps typed changes from being lost when a form is left.
import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router'
import { isAsking } from './useConfirm.ts'

/**
 * Wraps closing a form. With unsaved changes it asks first, going back closes the
 * form instead of leaving the page, and reloading asks the browser to confirm.
 */
export function useFormGuard(dirty: boolean, onClose: () => void) {
  const [requested, setRequested] = useState(false)
  /** The last back only closed a question that was open over the form. */
  const [forQuestion, setForQuestion] = useState(false)
  // Only the back and forward buttons are held; the app's own links still work.
  const blocker = useBlocker(({ historyAction }) => {
    if (historyAction !== 'POP') return false
    setForQuestion(isAsking())
    return true
  })
  const wentBack = blocker.state === 'blocked' && !forQuestion

  // Going back with nothing typed simply closes the form.
  useEffect(() => {
    if (blocker.state !== 'blocked' || (dirty && !forQuestion)) return
    blocker.reset()
    if (!forQuestion) onClose()
  }, [blocker, dirty, forQuestion, onClose])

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
