import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import type { MemberId } from '../../shared/members.js'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'

/** The first person's picture, with how many more there are. */
export function MemberStack({ ids, size = 28 }: { ids: MemberId[]; size?: number }) {
  const lookup = useMemberLookup()
  if (ids.length <= 1) return <MemberAvatar id={ids[0]} size={size} />
  const names = ids.map((id) => lookup(id).name).join(', ')
  return (
    <Box component="span" title={names} sx={{ position: 'relative', display: 'inline-flex' }}>
      <MemberAvatar id={ids[0]} size={size} />
      <Box
        component="span"
        aria-hidden
        sx={{
          position: 'absolute',
          right: -8,
          bottom: -6,
          px: '3px',
          border: `1.5px solid ${COLORS.outline}`,
          borderRadius: '999px',
          bgcolor: COLORS.surface,
          fontSize: SMALL_TEXT,
          fontWeight: 600,
          lineHeight: '17px',
        }}
      >
        +{ids.length - 1}
      </Box>
    </Box>
  )
}

export function MemberAvatar({ id, size = 32 }: { id: MemberId; size?: number }) {
  const member = useMemberLookup()(id)
  return (
    <Avatar
      title={member.name}
      alt={member.name}
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.48,
        fontWeight: 600,
        bgcolor: member.color.hex,
        color: COLORS.onMember,
      }}
    >
      {member.shortName[0]}
    </Avatar>
  )
}
