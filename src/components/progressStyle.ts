import ReviewIcon from '@mui/icons-material/RateReviewRounded'
import BlockedIcon from '@mui/icons-material/BlockRounded'
import DoneIcon from '@mui/icons-material/CheckCircleRounded'
import InProgressIcon from '@mui/icons-material/TimelapseRounded'
import TodoIcon from '@mui/icons-material/RadioButtonUncheckedRounded'
import type { Progress } from '../../shared/progress.js'
import { COLORS } from '../theme/colors.ts'

export const PROGRESS_STYLE: Record<
  Progress,
  { color: string; background: string; outline: string; Icon: typeof DoneIcon }
> = {
  todo: { color: COLORS.textSecondary, background: COLORS.surface, outline: COLORS.outline, Icon: TodoIcon },
  in_progress: { color: COLORS.inProgress, background: COLORS.inProgressSoft, outline: COLORS.inProgressOutline, Icon: InProgressIcon },
  blocked: { color: COLORS.blocked, background: COLORS.blockedSoft, outline: COLORS.blockedOutline, Icon: BlockedIcon },
  review: { color: COLORS.review, background: COLORS.reviewSoft, outline: COLORS.reviewOutline, Icon: ReviewIcon },
  done: { color: COLORS.selectedText, background: COLORS.selected, outline: COLORS.outline, Icon: DoneIcon },
}
