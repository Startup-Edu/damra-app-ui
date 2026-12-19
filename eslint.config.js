import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
  globalIgnores(["dist", "storybook-static", "src/routeTree.gen.ts"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // React Compiler diagnostics. This app doesn't run the compiler
      // (@vitejs/plugin-react without babel-plugin-react-compiler), so they
      // only flag code the compiler would skip, not bugs.
      "react-hooks/incompatible-library": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // - TanStack file routes export `Route` beside their page components; the router
    //   plugin (autoCodeSplitting) splits the components out, so HMR is unaffected.
    // - shadcn/ui primitives export their cva variant helpers (buttonVariants…) by design.
    // - Stories export their metadata beside the components they render.
    files: [
      "src/routes/**/*.tsx",
      "src/components/ui/**/*.tsx",
      "**/*.stories.tsx",
      ".storybook/**/*.tsx",
    ],
    rules: { "react-refresh/only-export-components": "off" },
  },
  {
    // Test files may use loose fixtures.
    files: ["**/*.test.{ts,tsx}"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
])
