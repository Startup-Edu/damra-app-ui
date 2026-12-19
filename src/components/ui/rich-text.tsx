import * as React from "react"

import { parseRichText, type RichNode } from "@/lib/rich-text"
import { cn } from "@/lib/utils"

const Formula = React.lazy(() => import("./formula"))

/** A formula, or its LaTeX until the drawing code has loaded. */
export function FormulaText({ latex }: { latex: string }) {
  return (
    <React.Suspense fallback={latex}>
      <Formula latex={latex} />
    </React.Suspense>
  )
}

const isBlock = (node?: RichNode) =>
  typeof node === "object" &&
  "tag" in node &&
  ["p", "ol", "ul", "li"].includes(node.tag)

function render(nodes: RichNode[], inline: boolean): React.ReactNode {
  return nodes.map((node, i) => {
    if (typeof node === "string") return node
    if ("formula" in node) return <FormulaText key={i} latex={node.formula} />
    const { tag: Tag, children } = node
    if (Tag === "br") return inline ? " " : <br key={i} />
    if (inline && isBlock(node))
      return (
        <React.Fragment key={i}>
          {render(children, inline)}
          {isBlock(nodes[i + 1]) && " "}
        </React.Fragment>
      )
    return <Tag key={i}>{render(children, inline)}</Tag>
  })
}

/**
 * Shows question text written in RichTextEditor, or plain or imported text.
 * `inline` puts it on one line: table cells, lists, buttons.
 */
export function RichText({
  text,
  inline = false,
  className,
}: {
  text: string | null | undefined
  inline?: boolean
  className?: string
}) {
  const Root = inline ? "span" : "div"
  return (
    <Root
      data-slot="rich-text"
      className={cn(!inline && "rich-text wrap-break-word", className)}
    >
      {render(parseRichText(text ?? ""), inline)}
    </Root>
  )
}
