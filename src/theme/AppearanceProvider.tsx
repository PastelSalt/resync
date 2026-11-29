// Dresses the app in the theme this device chose.
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { useLayoutEffect, useMemo, type ReactNode } from 'react'
import { DEVICE_KEYS, useAppearance, writeSetting } from '../lib/device.ts'
import { createAppTheme } from './theme.ts'
import { themeColors } from './tokens.ts'

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [appearance] = useAppearance()
  const { choice, base, color } = appearance
  const { colors, theme } = useMemo(() => {
    const colors = themeColors({ choice, base, color })
    return { colors, theme: createAppTheme(colors) }
  }, [choice, base, color])

  useLayoutEffect(() => {
    const { mode, tokens } = colors
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens.page)
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', mode)
    // index.html painted the page before the app loaded; the theme does it from here.
    document.documentElement.removeAttribute('style')
    // What index.html reads next time.
    writeSetting(DEVICE_KEYS.themeStart, JSON.stringify({ page: tokens.page, mode }))
  }, [colors])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
