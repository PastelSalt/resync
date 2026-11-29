// What needs attention in a project, as colored words.
import Box from '@mui/material/Box'
import { COLORS } from '../theme/colors.ts'
import { PROGRESS_STYLE } from './progressStyle.ts'

interface ProjectCountsProps {
  overdue: number
  blocked: number
  soon: number
}

export function ProjectCounts({ overdue, blocked, soon }: ProjectCountsProps) {
  const counts = [
    { count: overdue, word: 'overdue', color: COLORS.overdue },
    { count: blocked, word: 'blocked', color: PROGRESS_STYLE.blocked.color },
    { count: soon, word: 'due soon', color: COLORS.soon },
  ]
  return (
    <>
      {counts
        .filter((item) => item.count > 0)
        .map((item) => (
          <Box component="span" key={item.word} sx={{ color: item.color, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {item.count} {item.word}
          </Box>
        ))}
    </>
  )
}
