import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import type { MemberId } from '../../shared/members.js'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS, RADIUS, SMALL_TEXT } from '../theme/colors.ts'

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
        color: COLORS.text,
        border: `1.5px solid ${member.color.edge}`,
      }}
    >
      {member.shortName[0]}
    </Avatar>
  )
}

/** The member's first name on their color. */
export function MemberChip({ id }: { id: MemberId }) {
  const member = useMemberLookup()(id)
  return (
    <Box
      component="span"
      title={member.name}
      sx={{
        display: 'inline-block',
        maxWidth: '100%',
        px: 1.25,
        py: '1px',
        borderRadius: RADIUS.pill,
        bgcolor: member.color.hex,
        border: `1.5px solid ${member.color.edge}`,
        color: COLORS.text,
        fontSize: SMALL_TEXT,
        fontWeight: 500,
        lineHeight: 1.5,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {member.shortName}
    </Box>
  )
}
