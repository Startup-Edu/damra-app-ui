import { useEffect, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { X, PanelsTopLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLayoutStore } from "@/store/useLayoutStore"
import { useAuthStore } from "@/store/useAuthStore"
import { useIsDesktop } from "@/hooks/use-mobile"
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
          "group flex items-center gap-x-3 rounded-lg px-3 py-2 text-sm font-medium outline-none",
          "transition-[transform,background-color,color,border-color,box-shadow] duration-160 ease-out active:scale-[0.98] motion-reduce:transition-none",
          "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          rail && "justify-center px-2"
        )}
        activeProps={{
          className:
            "bg-background text-foreground font-semibold border border-border/80 dark:bg-white/[0.08] dark:text-white dark:border-white/[0.08]",
        }}
        inactiveProps={{
          className:
            "text-muted-foreground hover:bg-neutral-500/10 hover:text-foreground border border-transparent",
        }}
      >
        {({ isActive }) => (
          <>
            <item.icon
              aria-hidden
              className={cn(
                "size-5 shrink-0 transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground group-hover:text-foreground"
              )}
            />
            {!rail && <span className="truncate">{item.name}</span>}
          </>
        )}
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
          className="fixed inset-0 z-40 bg-neutral-900/50 backdrop-blur-sm lg:hidden"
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
          "border-sidebar-border border-r bg-sidebar text-sidebar-foreground",
          "transition-[width,transform] duration-200 ease-out motion-reduce:transition-none",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
          rail && "lg:w-20"
        )}
      >
        <div
          className={cn(
            "border-sidebar-border flex h-16 shrink-0 items-center border-b",
            rail ? "justify-center px-0" : "justify-between px-6"
          )}
        >
          <Link
            to="/"
            onClick={closeDrawer}
            aria-label={rail ? "Damra App home" : undefined}
            className="flex items-center gap-2.5 text-sidebar-foreground"
          >
            <PanelsTopLeft className="size-6 text-primary" aria-hidden />
            {!rail && (
              <span className="text-lg font-semibold tracking-tight">
                Damra App
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-sidebar-foreground/70 transition-[transform,colors] duration-160 ease-out hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:scale-[0.95] lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* min-h-0 lets the flex child shrink below its content, so the list scrolls instead of being clipped. */}
        <ScrollArea className="min-h-0 flex-1">
          <nav aria-label="Main" className="flex flex-col gap-y-3 px-3 py-4">
            {navigationGroups.map((group, groupIdx) => (
              <div
                key={group.groupName || groupIdx}
                className="flex flex-col gap-y-1"
              >
                {groupIdx > 0 && (
                  <div
                    aria-hidden
                    className="border-sidebar-border/60 my-1 border-t"
                  />
                )}
                {group.groupName && !rail && (
                  <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-sidebar-foreground/50 uppercase">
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
