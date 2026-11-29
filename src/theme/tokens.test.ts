import { describe, expect, it } from 'vitest'
import { PALETTE } from '../../shared/palette.js'
import { contrast, fromHsl, isHexColor, mixHex, toHsl } from './color.ts'
import {
  DEFAULT_APPEARANCE,
  LIGHT,
  readAppearance,
  themeColors,
  themeFrom,
  variableName,
  type ThemeColors,
  type TokenName,
} from './tokens.ts'

/** Pairs that must be readable: what is drawn, what it is drawn on, and how clearly. */
const PAIRS: [TokenName, TokenName[], number][] = [
  ['text', ['surface', 'page', 'soft', 'weekend'], 4.5],
  ['textSecondary', ['surface', 'page', 'soft', 'selected'], 4.5],
  ['greenText', ['surface', 'soft'], 4.5],
  ['onPrimary', ['primary', 'primaryHover'], 4.5],
  ['selectedText', ['selected'], 4.5],
  ['outline', ['surface', 'soft'], 3],
  ['primary', ['surface'], 3],
  ['overdue', ['surface', 'soft', 'overdueSoft'], 4.5],
  ['soon', ['surface', 'soft', 'soonSoft'], 4.5],
  ['inProgress', ['inProgressSoft'], 4.5],
  ['blocked', ['blockedSoft', 'surface'], 4.5],
  ['review', ['reviewSoft'], 4.5],
  ['onDanger', ['overdue', 'dangerHover'], 4.5],
]

/** The pairs of a theme that fall short, as words. */
function unreadable({ tokens }: ThemeColors) {
  const short: string[] = []
  const check = (name: string, over: string, under: string, wanted: number) => {
    const found = contrast(over, under)
    if (found < wanted) short.push(`${name} ${found.toFixed(2)} < ${wanted}`)
  }
  for (const [over, unders, wanted] of PAIRS) {
    for (const under of unders) check(`${over} on ${under}`, tokens[over], tokens[under], wanted)
  }
  const share = Number.parseInt(tokens.doneMix, 10) / 100
  for (const { key, hex } of PALETTE) {
    check(`name on ${key}`, tokens.onMember, hex, 4.5)
    check(`finished ${key}`, tokens.doneText, mixHex(hex, tokens.surface, share), 4.5)
  }
  return short
}

describe('themes', () => {
  it('keep Light exactly as it was', () => {
    expect(themeColors(DEFAULT_APPEARANCE).tokens).toBe(LIGHT)
    expect(LIGHT).toMatchObject({ surface: '#FFFFFF', primary: '#43805F', text: '#22352B', doneMix: '45%' })
  })

  it('are readable when ready-made', () => {
    for (const choice of ['light', 'dark', 'dark-green'] as const) {
      expect({ choice, short: unreadable(themeColors({ ...DEFAULT_APPEARANCE, choice })) }).toEqual({
        choice,
        short: [],
      })
    }
  })

  it('are readable from any color, light or dark', () => {
    const colors = ['#000000', '#FFFFFF', '#808080', '#1F5C3F']
    for (let hue = 0; hue < 360; hue += 15) {
      for (const saturation of [0.15, 0.6, 1]) {
        for (const lightness of [0.12, 0.35, 0.55, 0.8]) colors.push(fromHsl(hue, saturation, lightness))
      }
    }
    const short = colors.flatMap((color) =>
      (['light', 'dark'] as const).flatMap((mode) =>
        unreadable(themeFrom(color, mode, 0.8)).map((problem) => `${color} ${mode}: ${problem}`),
      ),
    )
    expect(short).toEqual([])
  })

  it('use the picked color for buttons when text can be read on it', () => {
    expect(themeFrom('#1F5C3F', 'light', 0.8).tokens.primary).toBe('#1F5C3F')
    // Too pale for white text: a darker shade of the same hue.
    const pale = themeFrom('#A8D5BA', 'light', 0.8).tokens.primary
    expect(pale).not.toBe('#A8D5BA')
    expect(Math.abs(toHsl(pale)[0] - toHsl('#A8D5BA')[0])).toBeLessThan(4)
  })

  it('read a saved choice, and fall back when it makes no sense', () => {
    expect(readAppearance('{"choice":"custom","base":"light","color":"#abcdef"}')).toEqual({
      choice: 'custom',
      base: 'light',
      color: '#ABCDEF',
    })
    for (const stored of [null, 'nonsense', 'null', '{"choice":"purple","color":"red"}']) {
      expect(readAppearance(stored)).toEqual(DEFAULT_APPEARANCE)
    }
    expect(isHexColor('#12345')).toBe(false)
    expect(variableName('inProgressSoft')).toBe('--rs-in-progress-soft')
  })
})
