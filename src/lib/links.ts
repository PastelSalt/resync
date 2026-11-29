// Finds the web addresses in text that people typed, so that they can be opened.
import { isWebLink } from '../../shared/validate.js'

export interface TextPart {
  text: string
  /** Set when this part is a web address. */
  href?: string
}

const ADDRESS = /https?:\/\/[^\s<>"“”]+/gi
const CLOSERS: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

const count = (text: string, mark: string) => text.split(mark).length - 1

/** Takes off punctuation that belongs to the sentence around an address. */
function trimmed(address: string): string {
  let result = address
  for (;;) {
    const last = result.at(-1)!
    const opener = CLOSERS[last]
    // A bracket that was opened inside the address is part of it.
    const sentence = opener ? count(result, last) > count(result, opener) : ".,;:!?'’".includes(last)
    if (!sentence) return result
    result = result.slice(0, -1)
  }
}

/** The text in order, with each `http` or `https` address as its own part. */
export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = []
  let at = 0
  for (const match of text.matchAll(ADDRESS)) {
    const href = trimmed(match[0])
    if (!isWebLink(href)) continue
    if (match.index > at) parts.push({ text: text.slice(at, match.index) })
    parts.push({ text: href, href })
    at = match.index + href.length
  }
  if (at < text.length) parts.push({ text: text.slice(at) })
  return parts
}

/** Every address in the text, once each. */
export const linksIn = (text: string) => [...new Set(splitLinks(text).flatMap((part) => part.href ?? []))]

/** Text without its empty lines, so that a short preview shows more of it. */
export const withoutEmptyLines = (text: string) => text.replace(/\n(?:[ \t]*\n)+/g, '\n')
