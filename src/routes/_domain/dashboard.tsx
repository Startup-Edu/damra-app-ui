import {
  createFileRoute,
  Outlet,
  useLocation,
  useNavigate,
} from "@tanstack/react-router"
import { useEffect } from "react"
import { DefaultLayout } from "@/components/layouts/DefaultLayout"
import { useAuthStore } from "@/store/useAuthStore"
import { requireSession } from "@/lib/route-guards"

export const Route = createFileRoute("/_domain/dashboard")({
  // Session is resolved before any dashboard page (or its data) loads.
  beforeLoad: requireSession,
  component: DashboardLayout,
})

function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  // The session can also end while a page is open (refresh failed → clearAuth).
  useEffect(() => {
    // Once the redirect has started, `location` is the login page: without the
    // path check every redirect would trigger the next one.
    if (!isAuthenticated && location.pathname.startsWith("/dashboard")) {
      navigate({
        to: "/auth/login",
        search: { redirect: location.href },
        replace: true,
      })
    }
  }, [isAuthenticated, navigate, location.href, location.pathname])

  if (!isAuthenticated) return null

  return (
    <DefaultLayout>
      <Outlet />
    </DefaultLayout>
  )
}
