// Shows one question at a time and answers whoever asked it.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Question } from '../lib/questions.ts'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { ConfirmContext, setAsking } from './useConfirm.ts'

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [question, setQuestion] = useState<Question | null>(null)
  const answer = useRef<((yes: boolean) => void) | null>(null)

  const ask = useCallback(
    (next: Question) =>
      new Promise<boolean>((resolve) => {
        answer.current?.(false)
        answer.current = (yes) => {
          answer.current = null
          setAsking(false)
          setQuestion(null)
          resolve(yes)
        }
        setAsking(true)
        setQuestion(next)
      }),
    [],
  )

  // Going back or forward means "no".
  useEffect(() => {
    const cancel = () => answer.current?.(false)
    window.addEventListener('popstate', cancel)
    return () => window.removeEventListener('popstate', cancel)
  }, [])

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      {question && (
        <ConfirmDialog
          {...question}
          onClose={() => answer.current?.(false)}
          onConfirm={() => answer.current?.(true)}
        />
      )}
    </ConfirmContext.Provider>
  )
}
