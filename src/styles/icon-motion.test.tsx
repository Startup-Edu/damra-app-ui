import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { render } from "@testing-library/react"
import * as lucide from "lucide-react"
import { navigationGroups } from "@/components/layouts/navigation"

const css = readFileSync("src/styles/icon-motion.css", "utf8")
const animated = new Set(css.match(/lucide-[a-z0-9-]+(?=[\s>:,)])/g))

const classesOf = (Icon: lucide.LucideIcon) => {
  const { container, unmount } = render(<Icon />)
  const classes = [...container.querySelector("svg")!.classList]
  unmount()
  return classes
}

it("has a movement for every icon in the sidebar", () => {
  const missing = navigationGroups
    .flatMap((group) => group.items)
    .filter((item) => !classesOf(item.icon).some((c) => animated.has(c)))
  expect(missing.map((item) => item.name)).toEqual([])
})

it("only names icons that Lucide still has", () => {
  // "lucide-trash-2" is exported as Trash2
  const iconOf = (name: string) =>
    lucide.icons[
      name
        .replace("lucide", "")
        .replace(/-(.)/g, (_, c: string) =>
          c.toUpperCase()
        ) as keyof typeof lucide.icons
    ]
  const gone = [...animated].filter(
    (name) => !iconOf(name) || !classesOf(iconOf(name)).includes(name)
  )
  expect(animated.size).toBeGreaterThan(20)
  expect(gone).toEqual([])
})
