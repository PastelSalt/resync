import CheckIcon from '@mui/icons-material/CheckRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import type { MemberId } from '../../shared/members.js'
import { memberSeed } from '../../shared/members.js'
import { PALETTE } from '../../shared/palette.js'
import { useMembers } from '../lib/queries.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'
import { useActions } from './useActions.ts'

/** The 12 colors. A color someone else has cannot be picked. */
export function ColorPicker({ memberId }: { memberId: MemberId }) {
  const members = useMembers()
  const actions = useActions()
  const current = members.data?.find((member) => member.id === memberId)?.color

  return (
    <Box
      sx={{
        display: 'grid',
        // Twelve colors fill whole rows: one row of twelve or two of six.
        gridTemplateColumns: {
          xs: 'repeat(auto-fill, minmax(88px, 1fr))',
          sm: 'repeat(6, minmax(0, 1fr))',
          lg: 'repeat(12, minmax(0, 1fr))',
        },
        gap: 1,
      }}
    >
      {PALETTE.map((color) => {
        const owner = members.data?.find((member) => member.color === color.key && member.id !== memberId)
        const selected = current === color.key
        return (
          <ButtonBase
            key={color.key}
            disabled={!members.data || Boolean(owner)}
            aria-pressed={selected}
            onClick={() => {
              if (!selected) void actions.setColor(memberId, color.key)
            }}
            sx={{
              display: 'grid',
              justifyItems: 'center',
              alignContent: 'start',
              gap: 0.5,
              p: 1,
              borderRadius: RADIUS.control,
              // Only your own color is outlined; taken ones are faded and named.
              border: `2px solid ${selected ? COLORS.outline : 'transparent'}`,
              bgcolor: selected ? COLORS.selected : COLORS.surface,
            }}
          >
            <Box
              component="span"
              sx={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                bgcolor: color.hex,
                border: `1.5px solid ${color.edge}`,
                opacity: owner ? 0.4 : 1,
                color: COLORS.onMember,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {selected && <CheckIcon />}
            </Box>
            <Box component="span" sx={{ fontSize: SMALL_TEXT, fontWeight: 500 }}>
              {color.label}
            </Box>
            <Box component="span" sx={{ fontSize: SMALL_TEXT, color: 'text.secondary', minHeight: '1.4em' }}>
              {owner ? memberSeed(owner.id).shortName : selected ? 'You' : ''}
            </Box>
          </ButtonBase>
        )
      })}
    </Box>
  )
}
