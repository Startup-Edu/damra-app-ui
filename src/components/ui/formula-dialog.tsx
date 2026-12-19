import * as React from "react"
import katex from "katex"
import "katex/dist/katex.min.css"
import { MathfieldElement, type VirtualKeyboardLayout } from "mathlive"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// MathLive uses the fonts that come with KaTeX's stylesheet.
MathfieldElement.fontsDirectory = null
MathfieldElement.soundsDirectory = null

const MOVE = ["[left]", "[right]", { label: "[backspace]", width: 1 as const }]
const small = (latex: string) => ({ latex, class: "small" })

/**
 * School maths only; MathLive's own pages have keys KaTeX can't draw. Ten keys
 * fit a row, a separator counts as half. #@ is what is selected, #0 and #? are
 * the boxes to fill in.
 */
const KEYS: VirtualKeyboardLayout[] = [
  {
    label: "123",
    tooltip: "Numbers",
    rows: [
      [
        ...["x", "y", "[separator-5]", "[7]", "[8]", "[9]", "\\div"],
        "[separator-5]",
        small("\\frac{#@}{#0}"),
        small("\\sqrt{#0}"),
        small("\\sqrt[#0]{#?}"),
      ],
      [
        ...["n", "\\pi", "[separator-5]", "[4]", "[5]", "[6]", "\\times"],
        "[separator-5]",
        "#@^2",
        "#@^{#0}",
        "#@_{#0}",
      ],
      [
        ...["(", ")", "[separator-5]", "[1]", "[2]", "[3]", "[-]"],
        ...["[separator-5]", "\\pm", "\\degree", "\\%"],
      ],
      [
        ...["<", ">", "[separator-5]", "[0]", "[.]", "[=]", "[+]"],
        ...["[separator-5]", ...MOVE],
      ],
    ],
  },
  {
    label: "≤ ∑ ∠",
    tooltip: "Symbols",
    rows: [
      [
        ...["\\sin", "\\cos", "\\tan"].map(small),
        ...["\\le", "\\ge", "\\ne", "\\approx"],
        ...["\\to", "\\Rightarrow", "\\Leftrightarrow"],
      ],
      [
        ...["\\log", "\\ln", "\\lim_{#?}"].map(small),
        ...["\\angle", "\\triangle", "\\parallel", "\\perp"],
        ...["\\cdot", "\\therefore", "\\infty"],
      ],
      [
        ...["\\int_{#?}^{#?}", "\\sum_{#?}^{#?}", "\\left|#0\\right|"].map(
          small
        ),
        ...["\\in", "\\notin", "\\subset", "\\cup"],
        ...["\\cap", "\\emptyset", "\\mathbb{R}"],
      ],
      [
        ...["\\vec{#@}", "\\bar{#@}", "\\hat{#@}"].map(small),
        ...["\\forall", "\\exists", ":", ","],
        ...MOVE,
      ],
    ],
  },
]

const problem = (latex: string) => {
  if (latex.includes("\\placeholder")) return "Fill in the empty boxes."
  try {
    katex.renderToString(latex, { strict: "ignore" })
  } catch {
    return "Students can't see this formula. Try writing it another way."
  }
}

/**
 * Writes one formula with buttons, no code to learn. Loaded by RichTextEditor
 * only when it opens. Saving an empty one removes it.
 */
export default function FormulaDialog({
  latex,
  onSave,
  onClose,
}: {
  latex: string
  onSave: (latex: string) => void
  onClose: () => void
}) {
  const [field, setField] = React.useState<MathfieldElement | null>(null)
  const [error, setError] = React.useState("")

  /** Runs once the sheet is on the page; MathLive isn't a React component. */
  const attach = React.useCallback(
    (host: HTMLDivElement | null) => {
      if (!host) return
      const mathfield = new MathfieldElement({
        mathVirtualKeyboardPolicy: "manual",
      })
      mathfield.value = latex
      mathfield.setAttribute("aria-label", "Formula")
      mathfield.addEventListener("input", () => setError(""))
      host.prepend(mathfield)
      // Only possible once it is on the page.
      mathfield.menuItems = []
      setField(mathfield)

      mathfield.focus()
      const remove = () => mathfield.remove()
      // MathLive can't place its keys inside an iframe, where Storybook runs.
      if (window !== window.parent) return remove

      const keyboard = window.mathVirtualKeyboard
      const box = host.querySelector<HTMLElement>("[data-keyboard]")!
      const resize = () =>
        (box.style.height = `${keyboard.boundingRect.height}px`)
      keyboard.container = box
      keyboard.layouts = [...KEYS, "greek"]
      keyboard.addEventListener("geometrychange", resize)
      keyboard.show({ animate: false })
      resize()
      return () => {
        keyboard.removeEventListener("geometrychange", resize)
        keyboard.hide({ animate: false })
        keyboard.container = null
        remove()
      }
    },
    [latex]
  )

  const save = () => {
    const value = field?.getValue("latex").trim() ?? ""
    const message = value && problem(value)
    if (message) setError(message)
    else onSave(value)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="lg" initialFocus={() => field}>
        <DialogHeader>
          <DialogTitle>Formula</DialogTitle>
          <DialogDescription>
            Type it, or use the buttons. The arrow keys move between the boxes.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div
            ref={attach}
            data-base-ui-swipe-ignore=""
            // MathLive would switch to typing code.
            onKeyDownCapture={(event) => {
              if (event.key !== "Escape") return
              event.stopPropagation()
              onClose()
            }}
            className="formula-field space-y-3"
          >
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <div data-keyboard className="overflow-hidden rounded-md" />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            {latex ? "Save formula" : "Insert formula"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
