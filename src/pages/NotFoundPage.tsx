import SearchOffIcon from '@mui/icons-material/SearchOffRounded'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { Link } from 'react-router'
import { EmptyState } from '../components/States.tsx'

interface NotFoundPageProps {
  title?: string
  text?: string
  showTrash?: boolean
}

export function NotFoundPage({
  title = 'Page not found',
  text = 'This address does not lead anywhere.',
  showTrash,
}: NotFoundPageProps) {
  return (
    <EmptyState
      main
      icon={<SearchOffIcon />}
      title={title}
      text={text}
      action={
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
          <Button component={Link} to="/" variant="contained">
            Go home
          </Button>
          {showTrash && (
            <Button component={Link} to="/trash" variant="outlined">
              Open trash
            </Button>
          )}
        </Box>
      }
    />
  )
}
