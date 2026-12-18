import { useLayoutEffect } from "react"
import type { Decorator, Preview } from "@storybook/react-vite"
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router"

import { ThemeProvider, useTheme } from "../src/components/theme-provider"
import { Toaster } from "../src/components/ui/sonner"
import { TooltipProvider } from "../src/components/ui/tooltip"
import { ThemedDocs } from "./docs-container"
import "./preview.css"

/** Just enough router for components that render links. */
const router = createRouter({
  routeTree: createRootRoute(),
  history: createMemoryHistory(),
})

function ApplyTheme({ theme }: { theme: "light" | "dark" }) {
  const { setTheme } = useTheme()
  useLayoutEffect(() => setTheme(theme), [theme, setTheme])
  return null
}

const withApp: Decorator = (Story, { globals }) => (
  <ThemeProvider storageKey="storybook-theme">
    <ApplyTheme theme={globals.theme} />
    <RouterContextProvider router={router as never}>
      <TooltipProvider>
        <Story />
        <Toaster />
      </TooltipProvider>
    </RouterContextProvider>
  </ThemeProvider>
)

/** Controls and tables sit on cards in the app; stories show them the same way. */
const withSurface: Decorator = (Story, { parameters }) =>
  parameters.surface === "card" ? (
    <div className="rounded-lg bg-card p-5">
      <Story />
    </div>
  ) : (
    <Story />
  )

const preview: Preview = {
  decorators: [withSurface, withApp],
  globalTypes: {
    theme: {
      description: "Theme",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: import.meta.env.STORYBOOK_THEME ?? "light" },
  parameters: {
    a11y: { test: "error" },
    docs: { container: ThemedDocs },
    backgrounds: { disable: true },
    controls: { expanded: true },
    viewport: {
      options: {
        phone: {
          name: "Phone (375)",
          styles: { width: "375px", height: "740px" },
        },
        tablet: {
          name: "Tablet (768)",
          styles: { width: "768px", height: "1024px" },
        },
        desktop: {
          name: "Desktop (1280)",
          styles: { width: "1280px", height: "800px" },
        },
      },
    },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          "Components",
          "Patterns",
          "Contributing",
        ],
      },
    },
  },
}

export default preview
