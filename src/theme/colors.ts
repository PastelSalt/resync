// Values from the "Look" section of PLAN-A-01.md.
export const COLORS = {
  white: '#FFFFFF',
  patternDot: '#D5E9DD',
  /** Outline of buttons, inputs and other controls. */
  outline: '#5C9478',
  /** Softer outline of cards, dialogs and bars. */
  cardOutline: '#A8CCB8',
  /** Row and grid lines inside a card. */
  line: '#DCEBE2',
  primary: '#43805F',
  primaryHover: '#37694E',
  selected: '#CBEAD8',
  selectedText: '#1F5139',
  soft: '#EEF8F2',
  weekend: '#F5FAF7',
  text: '#22352B',
  textSecondary: '#4F6459',
  greenText: '#3A7356',
  overdue: '#A23A32',
  overdueSoft: '#FDE8E5',
  overdueOutline: '#D0746B',
  soon: '#7A5300',
  soonSoft: '#FFF1CE',
  soonOutline: '#B98A22',
} as const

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
