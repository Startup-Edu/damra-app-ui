import type { StorybookConfig } from "@storybook/react-vite"
import remarkGfm from "remark-gfm"

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx"],
  addons: [
    {
      name: "@storybook/addon-docs",
      // Tables and checklists in the .mdx pages.
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: { remarkPlugins: [remarkGfm] },
        },
      },
    },
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  // The app's Vite config generates routes; Storybook must not touch them.
  async viteFinal(config) {
    const plugins = (await Promise.all(config.plugins as unknown[])).flat(
      Infinity
    ) as { name: string }[]
    config.plugins = plugins.filter((p) => !p?.name?.includes("tanstack"))
    return config
  },
}

export default config
