// The forms with date fields. Their code arrives when a form is first opened.
import { lazy, Suspense, type ComponentProps } from 'react'
import { load } from './modules.ts'

const LazyProject = lazy(() => load.projectDialog().then((part) => ({ default: part.ProjectDialog })))
const LazyTask = lazy(() => load.taskDialog().then((part) => ({ default: part.TaskDialog })))
const LazyMilestone = lazy(() => load.milestoneDialog().then((part) => ({ default: part.MilestoneDialog })))

export function ProjectDialog(props: ComponentProps<typeof LazyProject>) {
  return (
    <Suspense fallback={null}>
      <LazyProject {...props} />
    </Suspense>
  )
}

export function TaskDialog(props: ComponentProps<typeof LazyTask>) {
  return (
    <Suspense fallback={null}>
      <LazyTask {...props} />
    </Suspense>
  )
}

export function MilestoneDialog(props: ComponentProps<typeof LazyMilestone>) {
  return (
    <Suspense fallback={null}>
      <LazyMilestone {...props} />
    </Suspense>
  )
}
