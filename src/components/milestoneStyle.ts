// The icon, color and words for a milestone group, shared by the list and chart.
import FlagIcon from '@mui/icons-material/FlagRounded'
import { dueLine, shortDue } from '../lib/status.ts'
import type { MilestoneGroup } from '../lib/milestones.ts'
import { COLORS } from '../theme/colors.ts'
import { STATUS_STYLE } from './statusStyle.ts'

export function milestoneLook(group: MilestoneGroup, today: string, archived: boolean) {
  const { milestone, state, done, total } = group
  if (!milestone) {
    return { name: 'No milestone', Icon: null, color: COLORS.textSecondary, count: '', due: '', shortDate: '' }
  }
  const style = state === 'open' ? { Icon: FlagIcon, color: COLORS.greenText } : STATUS_STYLE[state]
  const asTask = { deadline: milestone.dueDate, status: state === 'done' ? ('done' as const) : ('todo' as const) }
  return {
    name: milestone.name,
    Icon: style.Icon,
    color: style.color,
    count: total === 0 ? 'No tasks yet' : `${done} of ${total} done`,
    due: state === 'done' ? 'Done' : dueLine(asTask, today, archived),
    shortDate: shortDue(asTask, today, archived),
  }
}
