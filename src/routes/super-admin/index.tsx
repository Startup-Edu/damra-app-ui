import { createFileRoute, redirect } from '@tanstack/react-router'

// Legacy URL: /super-admin → /dashboard (see ./$.tsx).
export const Route = createFileRoute('/super-admin/')({
  beforeLoad: () => {
    throw redirect({ to: '/dashboard', replace: true })
  },
})
