// What components draw with. Each color is a CSS variable, so that it follows the
// theme; the values are in tokens.ts.
import { LIGHT, variableName, type TokenName } from './tokens.ts'

export const COLORS = Object.fromEntries(
  (Object.keys(LIGHT) as TokenName[]).map((name) => [name, `var(${variableName(name)})`]),
) as Record<TokenName, string>

/** A color at part strength, over whatever is behind it. */
export const faded = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

/** The fill of a finished task: the member's color sinking into the surface. */
export const doneFill = (color: string) =>
  `color-mix(in srgb, ${color} ${COLORS.doneMix}, ${COLORS.surface})`

export const RADIUS = {
  card: '16px',
  control: '12px',
  bar: '8px',
  pill: '999px',
} as const

/** Ready-made borders for the sx prop. */
export const BORDER = {
  card: `2px solid ${COLORS.cardOutline}`,
  control: `2px solid ${COLORS.outline}`,
} as const

export const SMALL_TEXT = '0.875rem'
