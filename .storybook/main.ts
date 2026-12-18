import type { StorybookConfig } from "@storybook/react-vite"

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-docs",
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
