import { createTheme } from '@mui/material/styles'

// Default MUI theme with light/dark following the device setting.
export const theme = createTheme({
  colorSchemes: { light: true, dark: true },
})
