// Screen sizes from the concept: phone below 600, tablet 600–899, desktop 900 and up.
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

export function useIsPhone() {
  const theme = useTheme()
  return useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })
}

/** A desktop too narrow for both the open sidebar and a wide chart. */
export function useIsNarrowDesktop() {
  const theme = useTheme()
  return useMediaQuery(theme.breakpoints.down('lg'), { noSsr: true })
}

export function useIsDesktop() {
  const theme = useTheme()
  return useMediaQuery(theme.breakpoints.up('md'), { noSsr: true })
}
