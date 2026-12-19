import { create } from "zustand"
import { persist } from "zustand/middleware"
import { DESKTOP_QUERY } from "@/hooks/use-mobile"

interface LayoutState {
  /** Desktop (≥ lg): sidebar shrunk to the icon rail. Remembered across reloads. */
  collapsed: boolean
  /** Below lg: the off-canvas drawer is open. Never remembered — pages load with it closed. */
  mobileOpen: boolean
  toggleCollapsed: () => void
  setMobileOpen: (open: boolean) => void
  /** Header button: collapses/expands on desktop, opens/closes the drawer on smaller screens. */
  toggleSidebar: () => void
}

const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      collapsed: false,
      mobileOpen: false,
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setMobileOpen: (open) => set({ mobileOpen: open }),
      toggleSidebar: () =>
        set((s) =>
          isDesktop()
            ? { collapsed: !s.collapsed }
            : { mobileOpen: !s.mobileOpen }
        ),
    }),
    {
      name: "damra-layout",
      partialize: (s) => ({ collapsed: s.collapsed }),
    }
  )
)
