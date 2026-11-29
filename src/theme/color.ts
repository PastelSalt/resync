// Color arithmetic for building themes and checking that they can be read.

type Triple = [number, number, number]

export const isHexColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value)

export function toRgb(hex: string): Triple {
  return [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as Triple
}

export function toHex(rgb: Triple): string {
  return `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

/** Hue in degrees, saturation and lightness from 0 to 1. */
export function toHsl(hex: string): Triple {
  const [r, g, b] = toRgb(hex).map((part) => part / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  const spread = max - min
  if (spread === 0) return [0, 0, lightness]
  const saturation = spread / (1 - Math.abs(2 * lightness - 1))
  const sixth =
    max === r ? ((g - b) / spread + 6) % 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4
  return [sixth * 60, Math.min(saturation, 1), lightness]
}

export function fromHsl(hue: number, saturation: number, lightness: number): string {
  const part = (place: number) => {
    const k = (place + hue / 30) % 12
    const reach = saturation * Math.min(lightness, 1 - lightness)
    return 255 * (lightness - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
  }
  return toHex([part(0), part(8), part(4)])
}

/** How bright a color looks, from 0 (black) to 1 (white), as WCAG measures it. */
export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((part) => {
    const value = part / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The WCAG contrast of two colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** The color of this hue and saturation that looks as bright as asked. */
export function withLuminance(hue: number, saturation: number, wanted: number): string {
  let low = 0
  let high = 1
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2
    if (luminance(fromHsl(hue, saturation, middle)) < wanted) low = middle
    else high = middle
  }
  return fromHsl(hue, saturation, (low + high) / 2)
}

/** `share` of the first color over the second, as CSS `color-mix` in sRGB does. */
export function mixHex(over: string, under: string, share: number): string {
  const [a, b] = [toRgb(over), toRgb(under)]
  return toHex(a.map((part, index) => part * share + b[index] * (1 - share)) as Triple)
}
