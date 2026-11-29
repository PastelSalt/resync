// Every color of the app by name, a set for each ready-made theme, and the set
// built from a color someone picks. Member colors are not here: they never change.
import { fromHsl, isHexColor, luminance, toHsl, withLuminance } from './color.ts'

export type Mode = 'light' | 'dark'

/** The Light theme: the values from the "Look" section of PLAN-A-01.md. */
export const LIGHT = {
  /** Behind everything, under the pattern. */
  page: '#FFFFFF',
  /** Cards, dialogs, fields and the chart. */
  surface: '#FFFFFF',
  patternDot: '#D5E9DD',
  /** Outline of buttons, inputs and other controls. */
  outline: '#5C9478',
  /** Softer outline of cards, dialogs and bars. */
  cardOutline: '#A8CCB8',
  /** Row and grid lines inside a card. */
  line: '#DCEBE2',
  primary: '#43805F',
  primaryHover: '#37694E',
  /** Text and icons on the primary color. */
  onPrimary: '#FFFFFF',
  selected: '#CBEAD8',
  selectedText: '#1F5139',
  soft: '#EEF8F2',
  weekend: '#F5FAF7',
  text: '#22352B',
  textSecondary: '#4F6459',
  /** Accent text: links and outlined buttons. */
  greenText: '#3A7356',
  /** Text on a member's color, which is pastel in every theme. */
  onMember: '#22352B',
  /** How much of a member's color a finished bar keeps, and the text on it. */
  doneMix: '45%',
  doneText: '#22352B',
  overdue: '#A23A32',
  overdueSoft: '#FDE8E5',
  overdueOutline: '#D0746B',
  dangerHover: '#86302A',
  onDanger: '#FFFFFF',
  soon: '#7A5300',
  soonSoft: '#FFF1CE',
  soonOutline: '#B98A22',
  inProgress: '#1F5D8C',
  inProgressSoft: '#E3F0FB',
  inProgressOutline: '#4C89BC',
  blocked: '#8F4511',
  blockedSoft: '#FCEBDD',
  blockedOutline: '#C4743C',
  review: '#55399E',
  reviewSoft: '#EFEAFB',
  reviewOutline: '#8B74CF',
  shadow: '#22352B',
}

export type TokenName = keyof typeof LIGHT
export type Tokens = Record<TokenName, string>

/** Warnings and progress keep their meaning in dark themes, in darker dress. */
const DARK_MEANINGS = {
  onDanger: '#2A0E0B',
  overdue: '#FFA79E',
  overdueSoft: '#3D1F1C',
  overdueOutline: '#C9665D',
  dangerHover: '#FFC0B9',
  soon: '#F5C860',
  soonSoft: '#3A2E10',
  soonOutline: '#B98A22',
  inProgress: '#9CCBF0',
  inProgressSoft: '#15304A',
  inProgressOutline: '#4C89BC',
  blocked: '#F2B184',
  blockedSoft: '#3F2412',
  blockedOutline: '#C4743C',
  review: '#C3B0F5',
  reviewSoft: '#2A2147',
  reviewOutline: '#8B74CF',
} satisfies Partial<Tokens>

export interface ThemeColors {
  mode: Mode
  tokens: Tokens
}

/**
 * A whole theme from one color. Its hue tints everything, `tint` says how
 * strongly the surfaces take it, and each shade is set by how bright it looks,
 * so that any color can be read.
 */
export function themeFrom(color: string, mode: Mode, tint: number): ThemeColors {
  const [hue, saturation] = toHsl(color)
  const capped = (limit: number) => Math.min(saturation, limit)
  const surface = (limit: number, lightness: number) => fromHsl(hue, capped(limit) * tint, lightness)
  const shade = (limit: number, brightness: number) => withLuminance(hue, capped(limit), brightness)
  const own = luminance(color)

  if (mode === 'light') {
    // White text must be readable on it, and the color itself is used when it can be.
    const primary = own <= 0.17 ? color.toUpperCase() : shade(1, 0.16)
    return {
      mode,
      tokens: {
        ...LIGHT,
        page: surface(0.6, 0.985),
        patternDot: surface(0.45, 0.87),
        outline: shade(0.35, 0.24),
        cardOutline: surface(0.3, 0.73),
        line: surface(0.35, 0.895),
        primary,
        primaryHover: shade(1, luminance(primary) * 0.7),
        selected: surface(0.55, 0.86),
        selectedText: shade(0.6, 0.05),
        soft: surface(0.55, 0.955),
        weekend: surface(0.4, 0.975),
        text: shade(0.25, 0.03),
        textSecondary: shade(0.2, 0.09),
        greenText: shade(0.5, 0.13),
        shadow: shade(0.25, 0.03),
      },
    }
  }

  // Readable under white text, and still standing out from the dark surfaces.
  const primary = own >= 0.158 && own <= 0.175 ? color.toUpperCase() : shade(1, 0.165)
  const text = shade(0.15, 0.8)
  return {
    mode,
    tokens: {
      ...LIGHT,
      ...DARK_MEANINGS,
      page: surface(0.45, 0.065),
      surface: surface(0.45, 0.105),
      patternDot: surface(0.45, 0.17),
      outline: shade(0.35, 0.22),
      cardOutline: surface(0.45, 0.28),
      line: surface(0.45, 0.2),
      primary,
      primaryHover: shade(1, 0.13),
      selected: fromHsl(hue, capped(0.5) * Math.max(tint, 0.6), 0.22),
      selectedText: shade(0.4, 0.72),
      soft: surface(0.45, 0.15),
      weekend: surface(0.45, 0.13),
      text,
      textSecondary: shade(0.12, 0.52),
      greenText: shade(0.5, 0.45),
      doneMix: '35%',
      doneText: text,
      shadow: '#000000',
    },
  }
}

export const THEME_CHOICES = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'dark-green', label: 'Dark green' },
  { key: 'custom', label: 'Custom' },
] as const

export type ThemeChoice = (typeof THEME_CHOICES)[number]['key']

/** What a device remembers about its theme. */
export interface Appearance {
  choice: ThemeChoice
  /** The custom theme: light or dark, and its color as #RRGGBB. */
  base: Mode
  color: string
}

export const DEFAULT_APPEARANCE: Appearance = { choice: 'light', base: 'dark', color: '#1F5C3F' }

/** The saved choice, with anything missing or unreadable replaced by the default. */
export function readAppearance(stored: string | null): Appearance {
  let value: Partial<Appearance> = {}
  try {
    value = (JSON.parse(stored ?? '{}') ?? {}) as Partial<Appearance>
  } catch {
    // Not what was saved by the app: start from the default.
  }
  const { choice, base, color } = value
  return {
    choice: THEME_CHOICES.some((item) => item.key === choice) ? choice! : DEFAULT_APPEARANCE.choice,
    base: base === 'light' || base === 'dark' ? base : DEFAULT_APPEARANCE.base,
    color: typeof color === 'string' && isHexColor(color) ? color.toUpperCase() : DEFAULT_APPEARANCE.color,
  }
}

export function themeColors({ choice, base, color }: Appearance): ThemeColors {
  switch (choice) {
    case 'light':
      return { mode: 'light', tokens: LIGHT }
    case 'dark':
      return themeFrom('#43805F', 'dark', 0.25)
    case 'dark-green':
      return themeFrom('#1F7A4D', 'dark', 1)
    case 'custom':
      return themeFrom(color, base, 0.8)
  }
}

/** The name of the CSS variable that carries a token. */
export const variableName = (name: TokenName) => `--rs-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`

export const cssVariables = (tokens: Tokens) =>
  Object.fromEntries((Object.keys(tokens) as TokenName[]).map((name) => [variableName(name), tokens[name]]))
