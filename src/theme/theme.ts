import { createTheme } from '@mui/material/styles'
import type {} from '@mui/x-date-pickers/themeAugmentation'
import { BORDER, COLORS, faded, RADIUS, SMALL_TEXT } from './colors.ts'
import { cssVariables, type ThemeColors } from './tokens.ts'

/** Thicker and darker than any outline, so keyboard focus stands apart. */
const focusRing = { outline: `3px solid ${COLORS.text}`, outlineOffset: 2 }

const selected = {
  backgroundColor: COLORS.selected,
  color: COLORS.selectedText,
}

const alertColors = {
  success: [COLORS.soft, COLORS.outline, COLORS.selectedText],
  info: [COLORS.soft, COLORS.outline, COLORS.selectedText],
  warning: [COLORS.soonSoft, COLORS.soonOutline, COLORS.soon],
  error: [COLORS.overdueSoft, COLORS.overdueOutline, COLORS.overdue],
} as const

/** MUI works with real color values; the rest of the styles follow the CSS variables. */
export const createAppTheme = ({ mode, tokens }: ThemeColors) => createTheme({
  palette: {
    mode,
    primary: {
      main: tokens.primary,
      light: tokens.selected,
      dark: tokens.primaryHover,
      contrastText: tokens.onPrimary,
    },
    error: { main: tokens.overdue, contrastText: tokens.onDanger },
    warning: { main: tokens.soon, contrastText: tokens.surface },
    success: { main: tokens.primary, contrastText: tokens.onPrimary },
    info: { main: tokens.primary, contrastText: tokens.onPrimary },
    background: { default: tokens.page, paper: tokens.surface },
    text: { primary: tokens.text, secondary: tokens.textSecondary },
    divider: tokens.line,
    action: { hover: tokens.soft },
  },
  typography: {
    fontFamily: "'Fredoka Variable', Fredoka, system-ui, sans-serif",
    fontWeightMedium: 500,
    fontWeightBold: 600,
    h1: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.3, '@media (min-width:600px)': { fontSize: '1.75rem' } },
    h2: { fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.3 },
    h3: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.35 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: SMALL_TEXT, lineHeight: 1.5 },
    caption: { fontSize: SMALL_TEXT, lineHeight: 1.45 },
    // The heading of the date picker.
    overline: { fontSize: SMALL_TEXT, lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 500, fontSize: '0.9375rem' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': cssVariables(tokens),
        html: { colorScheme: mode },
        // The pattern sits on its own fixed layer: iPhones stutter on fixed backgrounds.
        'body::before': {
          content: '""',
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          backgroundImage: `radial-gradient(${COLORS.patternDot} 1.5px, transparent 1.6px), linear-gradient(${COLORS.soft}, transparent 320px)`,
          backgroundSize: '20px 20px, 100% 100%',
        },
        '@media (prefers-contrast: more), (forced-colors: active), print': {
          'body::before': { display: 'none' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            transitionDuration: '0.01ms !important',
            scrollBehavior: 'auto !important',
          },
        },
        '.MuiPickerPopper-paper': { border: BORDER.card, boxShadow: 'none' },
        // A phone turned sideways: Cancel and OK move beside the calendar, so both show.
        '@media (max-height: 500px)': {
          '.MuiDialog-paper.MuiDialog-paper:has(.MuiPickersLayout-landscape)': {
            margin: 8,
            maxHeight: 'calc(100% - 16px)',
          },
          '.MuiPickersLayout-root.MuiPickersLayout-landscape > .MuiPickersLayout-actionBar': {
            gridColumn: '1 / 2',
            gridRow: '2',
            alignSelf: 'end',
            padding: 8,
          },
        },
        // The calendar is 320 px wide: on the smallest phones, side lines would not fit.
        '@media (max-width: 359.95px)': {
          '.MuiDialog-paper:has(.MuiDateCalendar-root)': { borderLeftWidth: 0, borderRightWidth: 0 },
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: faded(COLORS.shadow, mode === 'dark' ? 65 : 35) } },
      },
    },
    MuiButtonBase: {
      // Plain buttons would otherwise use the browser's own font and its small size.
      styleOverrides: { root: { fontFamily: 'inherit', fontSize: 'inherit', '&.Mui-focusVisible': focusRing } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Every button is outlined, including plain text ones.
        root: {
          minHeight: 44,
          borderRadius: RADIUS.control,
          padding: '6px 14px',
          border: BORDER.control,
          backgroundColor: COLORS.surface,
          color: COLORS.greenText,
          '&:hover': { backgroundColor: COLORS.soft, border: BORDER.control },
          '&.Mui-disabled': { border: `2px dashed ${COLORS.cardOutline}` },
          variants: [
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                backgroundColor: COLORS.primary,
                borderColor: COLORS.primary,
                color: COLORS.onPrimary,
                '&:hover': { backgroundColor: COLORS.primaryHover, borderColor: COLORS.primaryHover },
              },
            },
            {
              props: { color: 'inherit' },
              style: { color: COLORS.text },
            },
            {
              props: { color: 'error' },
              style: {
                color: COLORS.overdue,
                borderColor: COLORS.overdueOutline,
                '&:hover': { backgroundColor: COLORS.overdueSoft, borderColor: COLORS.overdueOutline },
              },
            },
            {
              props: { variant: 'contained', color: 'error' },
              style: {
                backgroundColor: COLORS.overdue,
                borderColor: COLORS.overdue,
                color: COLORS.onDanger,
                '&:hover': { backgroundColor: COLORS.dangerHover, borderColor: COLORS.dangerHover },
              },
            },
            {
              props: { color: 'warning' },
              style: {
                color: COLORS.soon,
                borderColor: COLORS.soonOutline,
                '&:hover': { backgroundColor: COLORS.soonSoft, borderColor: COLORS.soonOutline },
              },
            },
          ],
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          borderRadius: RADIUS.control,
          // Icon buttons carry no outline of their own, to avoid boxes inside boxes.
          border: '2px solid transparent',
          color: COLORS.greenText,
          '&:hover': { backgroundColor: COLORS.soft },
          // Icons inside a field or the calendar header carry no border at all.
          '.MuiInputAdornment-root &': { border: 0 },
          '.MuiPickersCalendarHeader-root &': { minWidth: 36, minHeight: 36, border: 0 },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.card,
          border: `2px solid ${COLORS.primaryHover}`,
          boxShadow: `0 4px 14px ${faded(COLORS.shadow, 25)}`,
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: RADIUS.card, border: BORDER.card } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: RADIUS.card,
          border: BORDER.card,
          // The outline separates dialogs and menus, so they need no shadow.
          boxShadow: 'none',
          '&.MuiDialog-paperFullScreen': { borderRadius: 0, border: 0 },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { border: BORDER.card, borderRadius: RADIUS.control, boxShadow: 'none' },
      },
    },
    // The list under a field that is typed into looks like a menu.
    MuiAutocomplete: {
      styleOverrides: {
        paper: { border: BORDER.card, borderRadius: RADIUS.control, boxShadow: 'none' },
        option: { '&&': { minHeight: 44 }, '&&[aria-selected="true"], &&[aria-selected="true"].Mui-focused': selected },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 44,
          // Long project and task names wrap instead of making the list scroll sideways.
          whiteSpace: 'normal',
          overflowWrap: 'anywhere',
          '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': selected,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.control,
          backgroundColor: COLORS.surface,
          '&:hover:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.primaryHover,
          },
        },
        notchedOutline: { borderColor: COLORS.outline, borderWidth: 2, '& legend': { fontSize: '0.875em' } },
      },
    },
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: RADIUS.control, backgroundColor: COLORS.surface },
        notchedOutline: { borderColor: COLORS.outline, borderWidth: 2, '& legend': { fontSize: '0.875em' } },
      },
    },
    // A label on a field's outline stays at 14 px (MUI shrinks it to 12). The gap
    // in the outline above is widened to match.
    MuiInputLabel: {
      styleOverrides: {
        root: {
          '&.MuiInputLabel-outlined.MuiInputLabel-shrink': {
            transform: 'translate(14px, -9px) scale(0.875)',
            maxWidth: 'calc(114% - 28px)',
          },
        },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { fontSize: SMALL_TEXT } } },
    MuiBadge: {
      styleOverrides: {
        badge: {
          fontSize: SMALL_TEXT,
          '&:not(.MuiBadge-dot)': { height: 22, minWidth: 22, borderRadius: 11 },
        },
      },
    },
    MuiCheckbox: { styleOverrides: { root: { color: COLORS.outline } } },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.pill,
          fontWeight: 500,
          fontSize: SMALL_TEXT,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.outline}`,
        },
        // A finger needs a larger × than a mouse does.
        deletable: {
          '@media (pointer: coarse)': { height: 40, '& .MuiChip-deleteIcon': { fontSize: 28 } },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.control,
          alignItems: 'center',
          variants: (['success', 'info', 'warning', 'error'] as const).map((severity) => ({
            props: { severity },
            style: {
              backgroundColor: alertColors[severity][0],
              border: `1.5px solid ${alertColors[severity][1]}`,
              color: alertColors[severity][2],
              '& .MuiAlert-icon': { color: alertColors[severity][2] },
            },
          })),
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 48 },
        indicator: { display: 'none' },
        list: { gap: 8, alignItems: 'center' },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 44,
          fontSize: '1rem',
          textTransform: 'none',
          borderRadius: RADIUS.control,
          border: BORDER.control,
          backgroundColor: COLORS.surface,
          color: COLORS.greenText,
          '&.Mui-selected': selected,
          '&.Mui-focusVisible': { ...focusRing, outlineOffset: -5 },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          padding: '6px 14px',
          borderRadius: RADIUS.control,
          border: BORDER.control,
          backgroundColor: COLORS.surface,
          color: COLORS.greenText,
          textTransform: 'none',
          '&:hover': { backgroundColor: COLORS.soft },
          '&.Mui-selected, &.Mui-selected:hover': selected,
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { borderRadius: RADIUS.control },
        grouped: {
          // Neighbors share one full-strength line between them.
          '&:not(:first-of-type), &.Mui-selected + &.Mui-selected': {
            marginLeft: -2,
            borderLeft: BORDER.control,
          },
        },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          border: BORDER.card,
          borderRadius: RADIUS.card,
          '&::before': { display: 'none' },
          '&:first-of-type, &:last-of-type': { borderRadius: RADIUS.card },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.surface,
          color: COLORS.text,
          border: BORDER.control,
          fontSize: SMALL_TEXT,
        },
      },
    },
  },
})
