import { createContext, useContext } from 'react'

export interface Message {
  text: string
  severity?: 'success' | 'error' | 'info'
  actionLabel?: string
  onAction?: () => void
}

export const MessageContext = createContext<(message: Message) => void>(() => {})

/** Shows a short message at the bottom of the screen, optionally with Undo or Retry. */
export const useMessages = () => useContext(MessageContext)
