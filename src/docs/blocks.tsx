import { useSyncExternalStore, type ReactNode } from "react"
import { Source, Unstyled } from "@storybook/addon-docs/blocks"
import { Check, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// Small pieces the documentation pages are built from. They read the live
// tokens, so a page can't say something the CSS doesn't.

/** Re-renders when the theme switches. */
function useTheme() {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange)
      observer.observe(document.documentElement, {
        attributeFilter: ["data-theme"],
      })
      return () => observer.disconnect()
    },
    () => document.documentElement.dataset.theme ?? "light"
  )
}

type RGB = [number, number, number]

/** The colour a token really has on screen, on top of `under` if see-through. */
function paint(token: string, under: RGB = [255, 255, 255]): RGB {
  const probe = document.createElement("span")
  probe.style.color = `var(--${token})`
  document.body.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  const context = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!
  context.fillStyle = `rgb(${under.join(" ")})`
  context.fillRect(0, 0, 1, 1)
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

function luminance(rgb: RGB) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(text: string, surface: string) {
  const under = paint(surface, paint("card"))
  const [hi, lo] = [luminance(paint(text, under)), luminance(under)].sort(
    (a, b) => b - a
  )
  return (hi + 0.05) / (lo + 0.05)
}

export interface Pair {
  text: string
  on: string
  /** 4.5 for text, 3 for control borders and focus rings. */
  min: 4.5 | 3
  use: string
}

/** Contrast measured in the browser, for the theme that is showing. */
export function ContrastTable({ pairs }: { pairs: Pair[] }) {
  useTheme()
  return (
    <Unstyled>
      <div className="my-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="py-2 pr-4 font-medium">Example</th>
              <th className="py-2 pr-4 font-medium">Used for</th>
              <th className="py-2 pr-4 font-medium">Contrast</th>
              <th className="py-2 font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map(({ text, on, min, use }) => {
              const ratio = contrast(text, on)
              return (
                <tr key={text + on} className="border-t border-border">
                  <td className="py-2 pr-4">
                    <span
                      className="inline-block rounded-sm px-2.5 py-1 font-medium whitespace-nowrap"
                      style={{
                        color: `var(--${text})`,
                        background: `linear-gradient(var(--${on}), var(--${on})), var(--card)`,
                        boxShadow:
                          min === 3
                            ? `inset 0 0 0 2px var(--${text})`
                            : undefined,
                      }}
                    >
                      {text} on {on}
                    </span>
                  </td>
                  <td className="py-2 pr-4">{use}</td>
                  <td className="py-2 pr-4 tabular-nums">
                    {ratio.toFixed(1)}:1
                  </td>
                  <td className="py-2">
                    <Badge variant={ratio >= min ? "success" : "destructive"}>
                      {ratio >= min ? "Passes" : "Fails"} {min}:1
                    </Badge>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Unstyled>
  )
}

/** Colour chips: class name, live colour, and what it is for. */
export function Swatches({
  items,
}: {
  items: { token: string; className: string; use: string }[]
}) {
  return (
    <Unstyled>
      <ul className="my-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {items.map(({ token, className, use }) => (
          <li key={token} className="flex gap-3 text-sm">
            <span
              aria-hidden
              className="size-12 shrink-0 rounded-md"
              style={{
                background: `linear-gradient(var(--${token}), var(--${token})), var(--card)`,
                boxShadow: "inset 0 0 0 1px var(--border)",
              }}
            />
            <span className="min-w-0">
              <code className="block font-mono text-sm">{className}</code>
              <span className="text-muted-foreground">{use}</span>
            </span>
          </li>
        ))}
      </ul>
    </Unstyled>
  )
}

/** A frame that looks like the app's page, to show things in context. */
export function OnPage({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <Unstyled>
      <div
        className={cn(
          "my-4 rounded-lg bg-background p-5 text-sm text-foreground",
          className
        )}
      >
        {children}
      </div>
    </Unstyled>
  )
}

/** Side-by-side example of what to do and what to avoid. */
export function DoDont({
  good,
  bad,
  goodNote,
  badNote,
}: {
  good: ReactNode
  bad: ReactNode
  goodNote: string
  badNote: string
}) {
  const sides = [
    { label: "Do", node: good, note: goodNote, icon: Check, ok: true },
    { label: "Don't", node: bad, note: badNote, icon: X, ok: false },
  ]
  return (
    <Unstyled>
      <div className="my-4 grid gap-4 text-sm text-foreground md:grid-cols-2">
        {sides.map(({ label, node, note, icon: Icon, ok }) => (
          <figure key={label}>
            <div className="flex min-h-40 flex-col justify-center rounded-lg bg-background p-5">
              {node}
            </div>
            <figcaption className="mt-2 flex items-start gap-1.5">
              <Icon
                aria-hidden
                className={cn(
                  "mt-1 size-4 shrink-0",
                  ok ? "text-success" : "text-destructive"
                )}
              />
              <span>
                <strong className="font-semibold">{label}.</strong> {note}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Unstyled>
  )
}

/** The code of an example, ready to copy. */
export function Starter({ code }: { code: string }) {
  return <Source code={code} language="tsx" dark={useTheme() === "dark"} />
}
