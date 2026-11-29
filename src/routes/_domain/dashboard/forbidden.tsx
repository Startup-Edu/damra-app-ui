import { createFileRoute } from '@tanstack/react-router'
import { ForbiddenPage } from '@/components/status-page'

export const Route = createFileRoute('/_domain/dashboard/forbidden')({
  component: ForbiddenPage,
})
