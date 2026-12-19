import {
  useEffect,
  useLayoutEffect,
  useState,
  type PropsWithChildren,
} from "react"
import {
  DocsContainer,
  type DocsContainerProps,
} from "@storybook/addon-docs/blocks"
import { addons } from "storybook/preview-api"
import { create } from "storybook/theming"

type Theme = "light" | "dark"

const FONT = '"Inter Khmer Looped", "Noto Sans Khmer", system-ui, sans-serif'

/** Storybook needs plain colours here, so these repeat values of tokens.css. */
const THEMES = {
  light: create({
    base: "light",
    fontBase: FONT,
    appContentBg: "#ffffff",
    textColor: "#101416",
    textMutedColor: "#535c61",
    colorSecondary: "#a13204",
    appBorderColor: "#dde2e4",
  }),
  dark: create({
    base: "dark",
    fontBase: FONT,
    appContentBg: "#101416",
    textColor: "#eef1f2",
    textMutedColor: "#a9b2b6",
    colorSecondary: "#ff9d6c",
    appBorderColor: "#2f363a",
  }),
}

const initialTheme = (): Theme =>
  new URLSearchParams(location.search).get("globals")?.includes("theme:dark")
    ? "dark"
    : "light"

/** Docs pages follow the theme switch in the toolbar, like stories do. */
export function ThemedDocs({
  children,
  ...props
}: PropsWithChildren<DocsContainerProps>) {
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    const channel = addons.getChannel()
    const update = ({ globals }: { globals: { theme?: Theme } }) =>
      setTheme(globals.theme ?? "light")
    channel.on("globalsUpdated", update)
    return () => channel.off("globalsUpdated", update)
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.classList.toggle("dark", theme === "dark")
  }, [theme])

  return (
    <DocsContainer {...props} theme={THEMES[theme]}>
      {children}
    </DocsContainer>
  )
}
