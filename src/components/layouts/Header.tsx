import { Link, useNavigate } from "@tanstack/react-router"
import { useQueryClient } from "@tanstack/react-query"
import { UserCircle, LogOut, User, PanelLeft, Sun, Moon } from "lucide-react"
import { useLayoutStore } from "@/store/useLayoutStore"
import { useAuthStore } from "@/store/useAuthStore"
import { useTheme } from "@/components/theme-provider"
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
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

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

  const toggleTheme = () => setTheme(isDark ? "light" : "dark")

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-background px-4 sm:gap-x-6 sm:px-6">
      {/* Sidebar Toggle */}
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={toggleLabel}
        aria-controls={SIDEBAR_ID}
        aria-expanded={sidebarExpanded}
        title={toggleLabel}
        className="-m-2 rounded-md p-2 text-muted-foreground transition-[transform,color] duration-160 ease-out hover:text-foreground active:scale-[0.95]"
      >
        <PanelLeft className="size-5" aria-hidden />
      </button>

      <div className="flex flex-1 items-center justify-end gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex items-center gap-x-2 sm:gap-x-3">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark ? "Switch to light theme" : "Switch to dark theme"
            }
            className="rounded-md p-2 text-muted-foreground transition-[transform,color] duration-160 ease-out hover:text-foreground active:scale-[0.95]"
          >
            {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>

          <div className="h-6 w-px bg-border" aria-hidden="true" />

          {/* User Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-x-2 rounded-md p-1.5 text-sm font-medium text-foreground/90 transition-[transform,color] duration-160 ease-out outline-none hover:text-foreground active:scale-[0.98]"
              >
                <UserCircle className="size-7 text-muted-foreground" />
                <span className="hidden lg:block">{user?.name || "Guest"}</span>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm leading-none font-medium">
                    {user?.name || "Guest"}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email || "Not logged in"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Profile Link */}
              <DropdownMenuItem asChild className="cursor-pointer font-medium">
                <Link
                  to="/dashboard/profile"
                  className="flex w-full items-center"
                >
                  <User className="mr-2 size-4" />
                  <span>My Profile</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Logout Button */}
              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer font-medium text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <LogOut className="mr-2 size-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

// 2. Default Export (This prevents the "Uncaught SyntaxError" in Vite)
export default Header
