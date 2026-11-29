import CheckIcon from '@mui/icons-material/CheckRounded'
import ClockIcon from '@mui/icons-material/ScheduleRounded'
import WarningIcon from '@mui/icons-material/WarningRounded'
import { COLORS } from '../theme/colors.ts'

export const STATUS_STYLE = {
  done: {
    color: COLORS.selectedText,
    background: COLORS.selected,
    outline: COLORS.outline,
    Icon: CheckIcon,
    label: 'Done',
  },
  overdue: {
    color: COLORS.overdue,
    background: COLORS.overdueSoft,
    outline: COLORS.overdueOutline,
    Icon: WarningIcon,
    label: 'Overdue',
  },
  soon: {
    color: COLORS.soon,
    background: COLORS.soonSoft,
    outline: COLORS.soonOutline,
    Icon: ClockIcon,
    label: 'Due soon',
  },
} as const
