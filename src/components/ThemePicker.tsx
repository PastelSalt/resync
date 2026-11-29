// Chooses the theme of this device. It changes only your view, so nothing is asked.
import CheckIcon from '@mui/icons-material/CheckRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useAppearance } from '../lib/device.ts'
import { isHexColor } from '../theme/color.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { THEME_CHOICES, themeColors, type Appearance, type Mode } from '../theme/tokens.ts'

/** A small picture of a theme: its page, a card and a button. */
function Preview({ appearance }: { appearance: Appearance }) {
  const { tokens } = themeColors(appearance)
  return (
    <Box
      aria-hidden
      sx={{
        width: 88,
        height: 56,
        p: 0.75,
        borderRadius: RADIUS.bar,
        border: `1.5px solid ${COLORS.cardOutline}`,
        bgcolor: tokens.page,
      }}
    >
      <Box
        sx={{
          height: '100%',
          p: 0.5,
          display: 'grid',
          alignContent: 'space-between',
          borderRadius: '6px',
          border: `1.5px solid ${tokens.cardOutline}`,
          bgcolor: tokens.surface,
        }}
      >
        <Box sx={{ width: 44, height: 4, borderRadius: 2, bgcolor: tokens.text }} />
        <Box sx={{ width: 30, height: 10, borderRadius: '4px', bgcolor: tokens.primary }} />
      </Box>
    </Box>
  )
}

/** The color as typed. It is applied once it is a whole hex code. */
function HexField({ color, onPick }: { color: string; onPick: (color: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const written = (draft ?? color).trim()
  const wrong = draft !== null && !isHexColor(written.startsWith('#') ? written : `#${written}`)
  return (
    <TextField
      label="Hex code"
      value={draft ?? color}
      onChange={(event) => {
        const text = event.target.value
        const whole = text.trim().startsWith('#') ? text.trim() : `#${text.trim()}`
        if (isHexColor(whole)) onPick(whole.toUpperCase())
        setDraft(text)
      }}
      // Leaving the field shows the color in use again.
      onBlur={() => setDraft(null)}
      error={wrong}
      helperText={wrong ? 'Six digits, such as #1F5C3F' : undefined}
      slotProps={{ htmlInput: { maxLength: 7, spellCheck: false, autoCapitalize: 'characters' } }}
      sx={{ width: 170 }}
    />
  )
}

export function ThemePicker() {
  const [appearance, setAppearance] = useAppearance()
  const { choice, base, color } = appearance
  const custom = choice === 'custom'
  const adjusted = custom && themeColors(appearance).tokens.primary !== color

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box role="group" aria-label="Theme" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {THEME_CHOICES.map(({ key, label }) => {
          const selected = key === choice
          return (
            <ButtonBase
              key={key}
              aria-pressed={selected}
              onClick={() => setAppearance({ ...appearance, choice: key })}
              sx={{
                display: 'grid',
                justifyItems: 'center',
                gap: 0.75,
                p: 1,
                borderRadius: RADIUS.control,
                border: `2px solid ${selected ? COLORS.outline : 'transparent'}`,
                bgcolor: selected ? COLORS.selected : 'transparent',
                color: selected ? COLORS.selectedText : COLORS.text,
              }}
            >
              <Preview appearance={{ ...appearance, choice: key }} />
              <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontSize: SMALL_TEXT, fontWeight: 600 }}>
                {selected && <CheckIcon aria-hidden sx={{ fontSize: 18 }} />}
                {label}
              </Box>
            </ButtonBase>
          )
        })}
      </Box>

      {custom && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 2 }}>
          <ToggleButtonGroup
            exclusive
            value={base}
            aria-label="Light or dark"
            onChange={(_event, next: Mode | null) => next && setAppearance({ ...appearance, base: next })}
            sx={{ height: 56 }}
          >
            <ToggleButton value="light">Light</ToggleButton>
            <ToggleButton value="dark">Dark</ToggleButton>
          </ToggleButtonGroup>
          {/* The browser's own color picker. */}
          <Box
            component="input"
            type="color"
            aria-label="Pick a color"
            value={color}
            onChange={(event: { target: { value: string } }) =>
              setAppearance({ ...appearance, color: event.target.value.toUpperCase() })
            }
            sx={{
              width: 72,
              height: 56,
              p: 0.5,
              cursor: 'pointer',
              bgcolor: COLORS.surface,
              border: `2px solid ${COLORS.outline}`,
              borderRadius: RADIUS.control,
            }}
          />
          <HexField color={color} onPick={(next) => setAppearance({ ...appearance, color: next })} />
        </Box>
      )}

      {adjusted && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Buttons use a {base === 'dark' ? 'different' : 'darker'} shade of your color, so that text stays readable.
        </Typography>
      )}
    </Box>
  )
}
