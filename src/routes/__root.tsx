import { createRootRoute, Outlet } from '@tanstack/react-router'
import { NotFoundPage, RouteErrorPage } from '@/components/status-page'

export const Route = createRootRoute({
  // The root applies NO layout, allowing nested folders to choose their own
  component: () => <Outlet />,
  notFoundComponent: NotFoundPage,
  errorComponent: RouteErrorPage,
})
