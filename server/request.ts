// Reading a request, as described under "Request rules" in PLAN-B-01.md.
import { ApiError } from '../shared/errors.js'

/** The largest body a request may send, in bytes. */
export const BODY_LIMIT = 100 * 1024

export type Body = Record<string, unknown>

const refuse = (field: string, message: string) => new ApiError('validation_failed', { [field]: message })

/** The body as text, read no further than the limit. */
async function readText(request: Request): Promise<string> {
  if (!request.body) return ''
  const decoder = new TextDecoder()
  const reader = request.body.getReader()
  let text = ''
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    size += value.byteLength
    if (size > BODY_LIMIT) {
      await reader.cancel()
      throw refuse('body', 'This is too much to send at once')
    }
    text += decoder.decode(value, { stream: true })
  }
}

/** A JSON object, sent as such. */
export async function readBody(request: Request): Promise<Body> {
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get('content-type') ?? '')) {
    throw refuse('body', 'Send JSON')
  }
  let value: unknown
  const text = await readText(request)
  try {
    value = JSON.parse(text)
  } catch {
    throw refuse('body', 'This is not valid JSON')
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw refuse('body', 'Send a JSON object')
  }
  return value as Body
}

const KINDS = {
  text: (value: unknown) => typeof value === 'string',
  optionalText: (value: unknown) => typeof value === 'string' || value === null,
  flag: (value: unknown) => typeof value === 'boolean',
  textList: (value: unknown) => Array.isArray(value) && value.every((item) => typeof item === 'string'),
}

interface Types {
  text: string
  optionalText: string | null
  flag: boolean
  textList: string[]
}

type Picked<Spec extends Record<string, keyof Types>> = { [Key in keyof Spec]?: Types[Spec[Key]] }

/**
 * The listed fields of a body, each of the right type. Fields that were not sent
 * are left out, and unknown ones are ignored.
 */
export function pick<Spec extends Record<string, keyof Types>>(body: Body, spec: Spec): Picked<Spec> {
  const values: Body = {}
  const errors: Record<string, string> = {}
  for (const [field, kind] of Object.entries(spec)) {
    if (!Object.hasOwn(body, field)) continue
    if (KINDS[kind](body[field])) values[field] = body[field]
    else errors[field] = 'This value is the wrong kind'
  }
  if (Object.keys(errors).length > 0) throw new ApiError('validation_failed', errors)
  return values as Picked<Spec>
}

/** One of the listed words from the address, or the fallback when it is absent. */
export function choice<Word extends string>(
  url: URL,
  name: string,
  words: readonly Word[],
  fallback?: Word,
): Word {
  const value = url.searchParams.get(name) || fallback
  if (!value || !words.includes(value as Word)) throw refuse(name, `Use ${words.join(' or ')}`)
  return value as Word
}

/** A value from the address that must pass a check when it is given. */
export function optionalQuery(url: URL, name: string, accepts: (value: string) => boolean): string | undefined {
  const value = url.searchParams.get(name)
  if (!value) return undefined
  if (!accepts(value)) throw refuse(name, 'This value is not understood')
  return value
}
