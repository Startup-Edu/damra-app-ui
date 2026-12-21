import { Link, useNavigate } from "@tanstack/react-router"
import { useQueryClient } from "@tanstack/react-query"
import {
  UserCircle,
  LogOut,
  User,
  PanelLeft,
  SlidersHorizontal,
} from "lucide-react"
import { useLayoutStore } from "@/store/useLayoutStore"
import { useAuthStore } from "@/store/useAuthStore"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { useIsDesktop } from "@/hooks/use-mobile"
import { SIDEBAR_ID } from "@/components/layouts/navigation"
import { authApi } from "@/api/auth"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// 1. Named Export
export function Header() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toggleSidebar = useLayoutStore((state) => state.toggleSidebar)
  const collapsed = useLayoutStore((state) => state.collapsed)
  const mobileOpen = useLayoutStore((state) => state.mobileOpen)
  const isDesktop = useIsDesktop()
  const sidebarExpanded = isDesktop ? !collapsed : mobileOpen
  const toggleLabel = isDesktop
    ? collapsed
      ? "Expand sidebar"
      : "Collapse sidebar"
    : mobileOpen
      ? "Close menu"
      : "Open menu"

  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error("Backend logout failed:", error)
    }
    // Drop every cached response so the next account can't see this one's data.
    queryClient.clear()
    clearAuth()
    navigate({ to: "/auth/login" })
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-2 sm:px-4">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        aria-label={toggleLabel}
        aria-controls={SIDEBAR_ID}
        // Not aria-expanded:bg-accent: an open sidebar isn't a pressed button.
        aria-expanded={sidebarExpanded}
        title={toggleLabel}
        className="text-muted-foreground aria-expanded:not-hover:bg-transparent"
      >
        <PanelLeft aria-hidden className="size-5" />
      </Button>

      <div className="flex items-center gap-1">
        <ThemeToggle className="text-muted-foreground" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="px-2"
              aria-label={`Account: ${user?.name || "Guest"}`}
            >
              <UserCircle
                aria-hidden
                className="size-6 text-muted-foreground"
              />
              <span className="hidden lg:block">{user?.name || "Guest"}</span>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {user?.name || "Guest"}
                </p>
                <p className="text-xs break-all text-muted-foreground">
                  {user?.email || "Not logged in"}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/dashboard/profile">
                <User />
                My profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/dashboard/preferences">
                <SlidersHorizontal />
                Preferences
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

// 2. Default Export (This prevents the "Uncaught SyntaxError" in Vite)
export default Header
