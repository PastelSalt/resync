// How several responsible people are shown in little room.

/** "Harry, Kyle +1", for a line in a list. */
export function shortList(names: string[]): string {
  if (names.length <= 2) return names.join(', ')
  return `${names.slice(0, 2).join(', ')} +${names.length - 2}`
}

/** "Harry +2", for a chart bar or a narrow column. */
export function barLabel(names: string[]): string {
  return names.length <= 1 ? (names[0] ?? '') : `${names[0]} +${names.length - 1}`
}

/**
 * Each color as a horizontal band of equal height, for a CSS background. Bands
 * lie across, so that they are not read as parts of the task's time.
 */
export function bands(colors: string[]): string {
  if (colors.length <= 1) return colors[0] ?? 'transparent'
  const edge = (index: number) => `${((index / colors.length) * 100).toFixed(2)}%`
  const stops = colors.map((color, index) => `${color} ${edge(index)} ${edge(index + 1)}`)
  return `linear-gradient(to bottom, ${stops.join(', ')})`
}
