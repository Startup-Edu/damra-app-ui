import { afterEach } from "vitest"
import { cleanup } from "@testing-library/react"

// Testing Library only auto-cleans when test globals are enabled; we import
// vitest APIs explicitly, so unmount rendered trees after every test here.
afterEach(() => cleanup())

// jsdom has no matchMedia; components that ask for the screen width get desktop.
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
})) as unknown as typeof window.matchMedia
