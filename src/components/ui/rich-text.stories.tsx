import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { Field, FieldGroup } from "@/components/ui/field"
import { RichText } from "@/components/ui/rich-text"
import {
  RichTextEditor,
  type RichTextEditorProps,
} from "@/components/ui/rich-text-editor"
import { FormDialog } from "@/components/ui/shared"

function Demo({
  label = "Question (English)",
  error,
  value: initial = "",
  ...props
}: Partial<RichTextEditorProps> & { label?: string; error?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="max-w-md space-y-4">
      <Field label={label} error={error}>
        <RichTextEditor {...props} value={value} onChange={setValue} />
      </Field>
      <output data-testid="saved" className="block text-xs break-all">
        {value}
      </output>
    </div>
  )
}

const meta = {
  title: "Components/Rich text",
  component: Demo,
  parameters: { surface: "card" },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

const saved = (canvas: HTMLElement) =>
  within(canvas).getByTestId("saved").textContent
const box = (canvas: HTMLElement, name = "Question (English)") =>
  within(canvas).findByRole("textbox", { name })

/** Formulas and their dialog load when first needed. */
const LOADING = { timeout: 10_000 }

/** The simulated keyboard has no End key. */
const cursorToEnd = async (box: HTMLElement) => {
  await userEvent.click(box)
  getSelection()?.selectAllChildren(box)
  getSelection()?.collapseToEnd()
}

/** Nothing formatted, so it is saved as plain text. */
export const Empty: Story = {
  args: { placeholder: "What is 2 + 2?" },
  play: async ({ canvasElement }) => {
    await userEvent.click(await box(canvasElement))
    await userEvent.keyboard("Is 5 < 6?")
    await waitFor(() => expect(saved(canvasElement)).toBe("Is 5 < 6?"))
  },
}

export const Formatting: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await box(canvasElement))
    await userEvent.keyboard("H")
    await userEvent.click(canvas.getByRole("button", { name: /Subscript/ }))
    await userEvent.keyboard("2")
    await userEvent.click(canvas.getByRole("button", { name: /Subscript/ }))
    await userEvent.keyboard("O")
    await waitFor(() =>
      expect(saved(canvasElement)).toBe("<p>H<sub>2</sub>O</p>")
    )
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }))
    await waitFor(() =>
      expect(saved(canvasElement)).not.toBe("<p>H<sub>2</sub>O</p>")
    )
  },
}

export const Khmer: Story = {
  args: {
    label: "Question (Khmer)",
    value:
      "<p>តើ <strong>ផ្ទៃក្រឡា</strong> នៃរង្វង់ \\(\\pi r^2\\) ស្មើនឹងប៉ុន្មាន?</p><ul><li><p>កាំ \\(r = 3\\)</p></li><li><p>\\(\\pi \\approx 3.14\\)</p></li></ul>",
  },
  play: async ({ canvasElement }) => {
    await waitFor(
      () => expect(canvasElement.querySelectorAll(".katex")).toHaveLength(3),
      LOADING
    )
  },
}

export const WithError: Story = {
  args: { error: "Write the question in English." },
}

export const Disabled: Story = { args: { value: "Saving…", disabled: true } }

/** For answers. Enter does nothing. */
export const SingleLine: Story = {
  args: { singleLine: true, label: "Answer", value: "\\(\\frac{1}{2}\\) kg" },
  play: async ({ canvasElement }) => {
    await cursorToEnd(await box(canvasElement, "Answer"))
    await userEvent.keyboard("{Enter} x")
    await waitFor(() =>
      expect(saved(canvasElement)).toBe("\\(\\frac{1}{2}\\) kg x")
    )
  },
}

/** The formula keyboard works inside a form, and closing it keeps the form. */
export const FormulaInForm: Story = {
  render: function Render() {
    const [value, setValue] = useState("Solve")
    return (
      <FormDialog
        open
        onOpenChange={() => {}}
        title="Add question"
        submitLabel="Save"
        onSubmit={() => {}}
        size="xl"
        isDirty
      >
        <FieldGroup>
          <Field label="English">
            <RichTextEditor value={value} onChange={setValue} />
          </Field>
          <Field label="Khmer">
            <RichTextEditor value="" onChange={() => {}} />
          </Field>
        </FieldGroup>
        <output data-testid="saved">{value}</output>
      </FormDialog>
    )
  },
  play: async () => {
    await cursorToEnd(await screen.findByRole("textbox", { name: "English" }))
    await userEvent.keyboard(" ")
    await userEvent.click(screen.getByRole("button", { name: "Formula" }))
    const dialog = await screen.findByRole(
      "dialog",
      { name: "Formula" },
      LOADING
    )
    const field = await waitFor(() => {
      const found = dialog.querySelector("math-field")
      expect(found).not.toBeNull()
      return found as unknown as { value: string; insert: (s: string) => void }
    })
    const insert = within(dialog).getByRole("button", {
      name: "Insert formula",
    })

    field.insert("\\frac{1}{\\placeholder{}}")
    await userEvent.click(insert)
    await within(dialog).findByText("Fill in the empty boxes.")

    field.value = "\\frac{1}{2}"
    await userEvent.click(insert)
    await waitFor(() =>
      expect(screen.getByTestId("saved")).toHaveTextContent(
        "Solve \\(\\frac{1}{2}\\)"
      )
    )
    expect(screen.getByRole("dialog", { name: "Add question" })).toBeVisible()
  },
}

/** How students and lists see it. */
export const Shown: Story = {
  render: () => (
    <div className="max-w-md space-y-4">
      <RichText text="<p>Water is <strong>H<sub>2</sub>O</strong>.</p><ol><li><p>Ice</p></li><li><p>Steam</p></li></ol><p>\(E = mc^2\)</p>" />
      <p className="truncate">
        <RichText inline text="<p>On one line:</p><p>\(\sqrt{16} = 4\)</p>" />
      </p>
      <RichText text="Plain: 5 < 6" />
    </div>
  ),
}
