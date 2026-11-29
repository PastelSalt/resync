// `hex` fills bars and chips; `edge` is the darker outline that sets them off from white.
export const PALETTE = [
  { key: 'mint', label: 'Mint', hex: '#A8D5BA', edge: '#4C9C6C' },
  { key: 'sky', label: 'Sky', hex: '#A6D3EE', edge: '#4794C2' },
  { key: 'butter', label: 'Butter', hex: '#F2DC94', edge: '#A48B37' },
  { key: 'lavender', label: 'Lavender', hex: '#CBB8EC', edge: '#9D7DD4' },
  { key: 'apricot', label: 'Apricot', hex: '#F5C49A', edge: '#C17D44' },
  { key: 'rose', label: 'Rose', hex: '#F0B3CE', edge: '#CF6E99' },
  { key: 'sage', label: 'Sage', hex: '#C3D59F', edge: '#799541' },
  { key: 'coral', label: 'Coral', hex: '#F2A7A0', edge: '#CE746C' },
  { key: 'periwinkle', label: 'Periwinkle', hex: '#AFBDF0', edge: '#7589D1' },
  { key: 'aqua', label: 'Aqua', hex: '#9DDCD6', edge: '#389C92' },
  { key: 'sand', label: 'Sand', hex: '#D9C7A7', edge: '#A98749' },
  { key: 'mist', label: 'Mist', hex: '#C2CCD3', edge: '#7A909F' },
] as const

export type ColorKey = (typeof PALETTE)[number]['key']

export function isColorKey(value: unknown): value is ColorKey {
  return PALETTE.some((color) => color.key === value)
}

export function colorOf(key: ColorKey) {
  return PALETTE.find((color) => color.key === key) ?? PALETTE[0]
}
