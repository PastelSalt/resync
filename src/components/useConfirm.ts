import { createContext, useContext } from 'react'
import type { Question } from '../lib/questions.ts'

export const ConfirmContext = createContext<(question: Question) => Promise<boolean>>(() =>
  Promise.resolve(false),
)

/** Asks before a change. Resolves true only when the person confirms. */
export const useConfirm = () => useContext(ConfirmContext)

let asking = false

/** True while a question is on screen. Going back then only closes the question. */
export const isAsking = () => asking

export function setAsking(value: boolean) {
  asking = value
}
