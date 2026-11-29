import CheckIcon from '@mui/icons-material/CheckRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { MEMBERS, type MemberId } from '../../shared/members.js'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS } from '../theme/colors.ts'
import { MemberAvatar } from './Member.tsx'

/** The six names as large buttons, each outlined in its member's color. */
export function MemberButtons({ selected, onPick }: { selected?: MemberId; onPick: (id: MemberId) => void }) {
  const lookup = useMemberLookup()

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
      {MEMBERS.map((member) => {
        const isSelected = member.id === selected
        const { edge } = lookup(member.id).color
        const background = isSelected ? COLORS.selected : COLORS.white
        return (
          <Button
            key={member.id}
            aria-pressed={selected === undefined ? undefined : isSelected}
            onClick={() => onPick(member.id)}
            startIcon={<MemberAvatar id={member.id} size={36} />}
            endIcon={isSelected ? <CheckIcon /> : undefined}
            sx={{
              minHeight: 60,
              justifyContent: 'flex-start',
              textAlign: 'left',
              color: 'text.primary',
              bgcolor: background,
              borderColor: edge,
              '&:hover': { borderColor: edge, bgcolor: isSelected ? background : COLORS.soft },
              '& .MuiButton-endIcon': { ml: 'auto', color: COLORS.selectedText },
            }}
          >
            {lookup(member.id).name}
          </Button>
        )
      })}
    </Box>
  )
}
