// A project's tasks grouped under its milestones, as a list.
import ExpandIcon from '@mui/icons-material/ExpandMoreRounded'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import type { Progress } from '../../shared/progress.js'
import type { Task } from '../../shared/types.js'
import type { MilestoneGroup } from '../lib/milestones.ts'
import { COLORS, SMALL_TEXT } from '../theme/colors.ts'
import { clampLines } from './clamp.ts'
import { MilestoneMenu, type MilestoneActions } from './MilestoneMenu.tsx'
import { milestoneLook } from './milestoneStyle.ts'
import { TaskRows } from './TaskRows.tsx'

interface MilestoneListProps {
  groups: MilestoneGroup[]
  today: string
  archived: boolean
  /** Left out for archived projects, which cannot be changed. */
  actions?: MilestoneActions
  onToggle: (group: MilestoneGroup) => void
  onOpen: (task: Task) => void
  onStatus: (task: Task, status: Progress) => void
  waiting?: Map<string, string[]>
}

export function MilestoneList({ groups, today, archived, actions, onToggle, ...rows }: MilestoneListProps) {
  return (
    <Box>
      {groups.map((group) => {
        const { name, Icon, color, count, due } = milestoneLook(group, today, archived)
        const flagged = group.state === 'overdue' || group.state === 'soon'
        return (
          <Box
            component="section"
            key={group.key}
            aria-label={name}
            sx={{ '& + &': { borderTop: `1px solid ${COLORS.line}` } }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pr: 1, bgcolor: COLORS.soft }}>
              <ButtonBase
                aria-expanded={!group.folded}
                onClick={() => onToggle(group)}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 56,
                  justifyContent: 'flex-start',
                  gap: 1,
                  px: 1.5,
                  py: 0.75,
                  textAlign: 'left',
                  '&.Mui-focusVisible': { outlineOffset: -3 },
                }}
              >
                <ExpandIcon aria-hidden sx={{ transform: group.folded ? 'rotate(-90deg)' : 'none' }} />
                {Icon && <Icon aria-hidden sx={{ color, fontSize: 20 }} />}
                <Box component="span" sx={{ minWidth: 0, display: 'grid' }}>
                  <Box component="span" title={name} sx={{ ...clampLines(2), fontWeight: 600, overflowWrap: 'anywhere' }}>
                    {name}
                  </Box>
                  {group.milestone && (
                    <Box
                      component="span"
                      sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, fontSize: SMALL_TEXT, color: 'text.secondary' }}
                    >
                      <span>{count}</span>
                      <Box component="span" sx={{ color: flagged ? color : undefined, fontWeight: flagged ? 600 : 400 }}>
                        {due}
                      </Box>
                    </Box>
                  )}
                </Box>
              </ButtonBase>
              {group.milestone && actions && <MilestoneMenu milestone={group.milestone} {...actions} />}
            </Box>

            {!group.folded && group.tasks.length > 0 && (
              <Box sx={{ pl: { xs: 1, sm: 3 }, borderTop: `1px solid ${COLORS.line}` }}>
                <TaskRows tasks={group.tasks} today={today} archived={archived} showPerson {...rows} />
              </Box>
            )}
            {!group.folded && group.total === 0 && (
              <Typography
                variant="body2"
                sx={{ px: { xs: 6, sm: 8 }, py: 1.5, borderTop: `1px solid ${COLORS.line}`, color: 'text.secondary' }}
              >
                No tasks yet. Add one from the menu.
              </Typography>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
