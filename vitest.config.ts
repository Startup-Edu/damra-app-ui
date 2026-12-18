import { fileURLToPath } from "node:url"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) }

// Kept separate from vite.config.ts so tests don't run the TanStack Router
// generator or the dev proxy.
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        resolve: { alias },
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          restoreMocks: true,
          setupFiles: ["./src/test/setup.ts"],
        },
      },
      {
        // Every story runs in a real browser: it must render, pass its play
        // function and have no accessibility violations.
        plugins: [tailwindcss(), storybookTest({ configDir: ".storybook" })],
        resolve: { alias },
        test: {
          name: "stories",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
