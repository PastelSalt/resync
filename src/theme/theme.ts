import { createTheme } from '@mui/material/styles'
import type {} from '@mui/x-date-pickers/themeAugmentation'
import { BORDER, COLORS, RADIUS, SMALL_TEXT } from './colors.ts'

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

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: COLORS.primary,
      light: COLORS.selected,
      dark: COLORS.primaryHover,
      contrastText: COLORS.white,
    },
    error: { main: COLORS.overdue, contrastText: COLORS.white },
    warning: { main: COLORS.soon, contrastText: COLORS.white },
    success: { main: COLORS.primary, contrastText: COLORS.white },
    info: { main: COLORS.primary, contrastText: COLORS.white },
    background: { default: COLORS.white, paper: COLORS.white },
    text: { primary: COLORS.text, secondary: COLORS.textSecondary },
    divider: COLORS.line,
    action: { hover: COLORS.soft },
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
    button: { textTransform: 'none', fontWeight: 500, fontSize: '0.9375rem' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { colorScheme: 'light' },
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
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: 'rgb(34 53 43 / 0.35)' } },
      },
    },
    MuiButtonBase: {
      // Plain buttons would otherwise use the browser's own font.
      styleOverrides: { root: { fontFamily: 'inherit', '&.Mui-focusVisible': focusRing } },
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
          backgroundColor: COLORS.white,
          color: COLORS.greenText,
          '&:hover': { backgroundColor: COLORS.soft, border: BORDER.control },
          '&.Mui-disabled': { border: `2px dashed ${COLORS.cardOutline}` },
          variants: [
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                backgroundColor: COLORS.primary,
                borderColor: COLORS.primary,
                color: COLORS.white,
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
                color: COLORS.white,
                '&:hover': { backgroundColor: '#86302A', borderColor: '#86302A' },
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
          // Icons inside a field or the calendar header keep their usual small shape.
          '.MuiInputAdornment-root &, .MuiPickersCalendarHeader-root &': {
            minWidth: 36,
            minHeight: 36,
            border: 0,
          },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.card,
          border: `2px solid ${COLORS.primaryHover}`,
          boxShadow: '0 4px 14px rgb(34 53 43 / 0.25)',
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
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 44,
          '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': selected,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.control,
          backgroundColor: COLORS.white,
          '&:hover:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.primaryHover,
          },
        },
        notchedOutline: { borderColor: COLORS.outline, borderWidth: 2 },
      },
    },
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: RADIUS.control, backgroundColor: COLORS.white },
        notchedOutline: { borderColor: COLORS.outline, borderWidth: 2 },
      },
    },
    MuiCheckbox: { styleOverrides: { root: { color: COLORS.outline } } },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: RADIUS.pill,
          fontWeight: 500,
          fontSize: SMALL_TEXT,
          backgroundColor: COLORS.white,
          border: `1.5px solid ${COLORS.outline}`,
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
          backgroundColor: COLORS.white,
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
          backgroundColor: COLORS.white,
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
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          margin: '6px 4px',
          paddingBlock: 2,
          minWidth: 0,
          borderRadius: RADIUS.control,
          border: '2px solid transparent',
          color: COLORS.greenText,
          '&.Mui-selected': { ...selected, borderColor: COLORS.outline },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.white,
          color: COLORS.text,
          border: BORDER.control,
          fontSize: SMALL_TEXT,
        },
      },
    },
  },
})
