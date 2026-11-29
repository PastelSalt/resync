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
  todo: { color: COLORS.textSecondary, background: COLORS.white, outline: COLORS.outline, Icon: TodoIcon },
  in_progress: { color: '#1F5D8C', background: '#E3F0FB', outline: '#4C89BC', Icon: InProgressIcon },
  blocked: { color: '#8F4511', background: '#FCEBDD', outline: '#C4743C', Icon: BlockedIcon },
  review: { color: '#55399E', background: '#EFEAFB', outline: '#8B74CF', Icon: ReviewIcon },
  done: { color: COLORS.selectedText, background: COLORS.selected, outline: COLORS.outline, Icon: DoneIcon },
}
