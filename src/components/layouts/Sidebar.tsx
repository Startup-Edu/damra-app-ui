import { useEffect, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { X, PanelsTopLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLayoutStore } from "@/store/useLayoutStore"
import { useAuthStore } from "@/store/useAuthStore"
import { useIsDesktop } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { SIDEBAR_ID, visibleNavigation, type NavItem } from "./navigation"

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * App sidebar.
 * - Desktop (≥ lg): fixed, `w-64`, or a `w-20` icon rail when collapsed (remembered).
 * - Smaller screens: off-canvas drawer, closed on load; closes on link, backdrop or Escape,
 *   traps focus while open and gives it back to whatever opened it.
 */
export function Sidebar() {
  const collapsed = useLayoutStore((s) => s.collapsed)
  const mobileOpen = useLayoutStore((s) => s.mobileOpen)
  const setMobileOpen = useLayoutStore((s) => s.setMobileOpen)
  const user = useAuthStore((s) => s.user)
  const isDesktop = useIsDesktop()
  const asideRef = useRef<HTMLElement>(null)
  const navigationGroups = visibleNavigation(user)

  const rail = isDesktop && collapsed
  const drawerOpen = !isDesktop && mobileOpen

  // The drawer state means nothing on desktop; drop it so it doesn't pop open after resizing back.
  useEffect(() => {
    if (isDesktop && mobileOpen) setMobileOpen(false)
  }, [isDesktop, mobileOpen, setMobileOpen])

  useEffect(() => {
    if (!drawerOpen) return
    const aside = asideRef.current
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    aside?.querySelector<HTMLElement>(FOCUSABLE)?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false)
        return
      }
      if (e.key !== "Tab" || !aside) return
      const items = Array.from(aside.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [drawerOpen, setMobileOpen])

  const closeDrawer = () => {
    if (!isDesktop) setMobileOpen(false)
  }

  const renderItem = (item: NavItem) => {
    const link = (
      <Link
        to={item.href}
        activeOptions={{ exact: item.href === "/dashboard" }}
        onClick={closeDrawer}
        aria-label={rail ? item.name : undefined}
        className={cn(
          "flex min-h-9 items-center gap-x-3 rounded-md px-3 text-sm font-medium transition-colors duration-120 pointer-coarse:min-h-11",
          rail && "justify-center px-0"
        )}
        activeProps={{
          className: "bg-sidebar-active text-primary-text",
        }}
        inactiveProps={{
          className:
            "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
        }}
      >
        <item.icon aria-hidden className="size-5 shrink-0" />
        {!rail && <span className="truncate">{item.name}</span>}
      </Link>
    )
    if (!rail) return <div key={item.href}>{link}</div>
    return (
      <Tooltip key={item.href}>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>
          {item.name}
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <>
      {/* Drawer backdrop (below lg only) */}
      {drawerOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-40 bg-scrim lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        ref={asideRef}
        id={SIDEBAR_ID}
        aria-label="Sidebar"
        // Off-screen drawer must not be reachable with Tab or a screen reader.
        inert={!isDesktop && !mobileOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col",
          "bg-sidebar border-r text-sidebar-foreground",
          "transition-[width,transform] duration-200 ease-out motion-reduce:transition-none",
          drawerOpen ? "translate-x-0 shadow-lg" : "-translate-x-full",
          "lg:translate-x-0",
          rail && "lg:w-20"
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center",
            rail ? "justify-center px-0" : "justify-between pr-3 pl-6"
          )}
        >
          <Link
            to="/"
            onClick={closeDrawer}
            aria-label={rail ? "Damra App home" : undefined}
            className="flex items-center gap-2.5 rounded-md pointer-coarse:min-h-11"
          >
            <PanelsTopLeft className="size-6 text-primary" aria-hidden />
            {!rail && <span className="text-lg font-semibold">Damra App</span>}
          </Link>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="text-muted-foreground lg:hidden"
          >
            <X aria-hidden className="size-5" />
          </Button>
        </div>

        {/* min-h-0 lets the flex child shrink below its content, so the list scrolls instead of being clipped. */}
        <ScrollArea className="min-h-0 flex-1">
          <nav
            aria-label="Main"
            className="flex flex-col gap-y-5 px-3 pt-1 pb-6"
          >
            {navigationGroups.map((group, groupIdx) => (
              <div
                key={group.groupName || groupIdx}
                className="flex flex-col gap-y-0.5"
              >
                {group.groupName && !rail && (
                  <div className="px-3 pb-1 text-xs font-medium text-muted-foreground">
                    {group.groupName}
                  </div>
                )}
                {group.items.map(renderItem)}
              </div>
            ))}
          </nav>
        </ScrollArea>
      </aside>
    </>
  )
}
