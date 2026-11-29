import Avatar from '@mui/material/Avatar'
import type { MemberId } from '../../shared/members.js'
import { useMemberLookup } from '../lib/queries.ts'
import { COLORS } from '../theme/colors.ts'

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
      }}
    >
      {member.shortName[0]}
    </Avatar>
  )
}
