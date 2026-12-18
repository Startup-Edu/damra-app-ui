import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DESKTOP_QUERY } from "@/hooks/use-mobile"
import { useAuthStore } from "@/store/useAuthStore"
import { useLayoutStore } from "@/store/useLayoutStore"
import { Sidebar } from "./Sidebar"

function mockViewport(desktop: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: query === DESKTOP_QUERY ? desktop : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

async function renderSidebar(path = "/dashboard/schools") {
  const rootRoute = createRootRoute({
    component: () => (
      <>
        <Sidebar />
        <Outlet />
      </>
    ),
  })
  const anyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$",
    component: () => null,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([anyRoute]),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  render(
    <TooltipProvider delayDuration={0}>
      <RouterProvider router={router as never} />
    </TooltipProvider>
  )
  await screen.findByRole("navigation", { name: "Main" })
  return router
}

const admin = {
  id: "A",
  email: "a@x.test",
  name: "Admin",
  role: "ADMIN",
  permissions: [],
}
const teacher = {
  id: "T",
  email: "t@x.test",
  name: "Teacher",
  role: "TEACHER",
  permissions: ["read:exams", "read:contests", "read:questions"],
}

beforeEach(() => {
  globalThis.ResizeObserver ??=
    NoopResizeObserver as unknown as typeof ResizeObserver
  window.scrollTo = (() => {}) as typeof window.scrollTo // jsdom lacks it; the router's scroll restoration calls it
  localStorage.clear()
  useLayoutStore.setState({ collapsed: false, mobileOpen: false })
  useAuthStore.setState({ user: admin } as never)
})

afterEach(() => {
  document.body.style.overflow = ""
})

describe("Sidebar on desktop", () => {
  beforeEach(() => mockViewport(true))

  it("shows every group for an admin and marks the current page", async () => {
    await renderSidebar()
    for (const label of [
      "Schools",
      "Coin Ledger",
      "Reports",
      "Settings",
      "Audit Log",
      "Check Health",
    ]) {
      expect(screen.getByRole("link", { name: label })).toBeTruthy()
    }
    expect(
      screen.getByRole("link", { name: "Schools" }).getAttribute("aria-current")
    ).toBe("page")
    expect(
      screen
        .getByRole("complementary", { name: "Sidebar" })
        .hasAttribute("inert")
    ).toBe(false)
  })

  it("only shows what a teacher may open", async () => {
    useAuthStore.setState({ user: teacher } as never)
    await renderSidebar("/dashboard/exams")
    expect(screen.getByRole("link", { name: "Exams" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Contests" })).toBeTruthy()
    for (const hidden of [
      "Users Management",
      "Audit Log",
      "Coin Ledger",
      "Battles",
    ]) {
      expect(screen.queryByRole("link", { name: hidden })).toBeNull()
    }
  })

  it("collapses to an icon rail with tooltips instead of labels", async () => {
    useLayoutStore.setState({ collapsed: true })
    await renderSidebar()
    expect(screen.queryByText("Organization")).toBeNull() // group headings hidden
    const link = screen.getByRole("link", { name: "Schools" }) // still named via aria-label
    expect(link.textContent).toBe("")
    act(() => link.focus())
    expect((await screen.findByRole("tooltip")).textContent).toContain(
      "Schools"
    )
  })
})

describe("Sidebar below the desktop breakpoint", () => {
  beforeEach(() => mockViewport(false))

  it("starts closed and out of the tab order", async () => {
    await renderSidebar()
    expect(
      screen
        .getByRole("complementary", { hidden: true, name: "Sidebar" })
        .hasAttribute("inert")
    ).toBe(true)
  })

  it("opens as a drawer, locks page scroll, and closes on Escape", async () => {
    await renderSidebar()
    act(() => useLayoutStore.getState().setMobileOpen(true))
    expect(
      screen
        .getByRole("complementary", { name: "Sidebar" })
        .hasAttribute("inert")
    ).toBe(false)
    expect(document.body.style.overflow).toBe("hidden")
    fireEvent.keyDown(document, { key: "Escape" })
    expect(useLayoutStore.getState().mobileOpen).toBe(false)
    expect(document.body.style.overflow).toBe("")
  })

  it("closes after following a link", async () => {
    await renderSidebar()
    act(() => useLayoutStore.getState().setMobileOpen(true))
    fireEvent.click(screen.getByRole("link", { name: "Reports" }))
    expect(useLayoutStore.getState().mobileOpen).toBe(false)
  })
})

describe("useLayoutStore", () => {
  it("remembers the desktop collapse but never the drawer", () => {
    mockViewport(true)
    act(() => useLayoutStore.getState().toggleSidebar())
    expect(useLayoutStore.getState().collapsed).toBe(true)
    mockViewport(false)
    act(() => useLayoutStore.getState().toggleSidebar())
    expect(useLayoutStore.getState().mobileOpen).toBe(true)
    const saved = JSON.parse(localStorage.getItem("damra-layout") ?? "{}")
    expect(saved.state).toEqual({ collapsed: true })
  })
})
