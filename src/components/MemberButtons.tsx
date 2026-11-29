import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { MEMBERS, type MemberId } from '../../shared/members.js'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS } from '../theme/colors.ts'
import { MemberAvatar } from './Member.tsx'

/** The six names as large buttons, each outlined in its member's color. */
export function MemberButtons({ onPick }: { onPick: (id: MemberId) => void }) {
  const lookup = useMemberLookup()

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
      {MEMBERS.map((member) => {
        const { edge } = lookup(member.id).color
        return (
          <Button
            key={member.id}
            onClick={() => onPick(member.id)}
            startIcon={<MemberAvatar id={member.id} size={36} />}
            sx={{
              minHeight: 60,
              justifyContent: 'flex-start',
              textAlign: 'left',
              color: 'text.primary',
              borderColor: edge,
              '&:hover': { borderColor: edge, bgcolor: COLORS.soft },
            }}
          >
            {lookup(member.id).name}
          </Button>
        )
      })}
    </Box>
  )
}
