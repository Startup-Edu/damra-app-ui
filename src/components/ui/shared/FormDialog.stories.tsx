import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog, type FormDialogProps } from "./FormDialog"

function Example({
  long,
  ...props
}: Partial<FormDialogProps> & { long?: boolean }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  return (
    <>
      <Button onClick={() => setOpen(true)}>Add school</Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Add school"
        description="Students pick their school when they sign up."
        submitLabel="Add school"
        isDirty={name !== ""}
        onSubmit={() => {
          if (!name) setError("Enter the school name.")
          else setOpen(false)
        }}
        {...props}
      >
        <FieldGroup>
          <Field label="Name (English)" required error={error}>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Name (Khmer)">
            <Input />
          </Field>
        </FieldGroup>
        {long &&
          Array.from({ length: 8 }, (_, i) => (
            <Field key={i} label={`Note ${i + 1}`}>
              <Textarea />
            </Field>
          ))}
      </FormDialog>
    </>
  )
}

const open: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Add school" }))
  await screen.findByRole("dialog", { name: "Add school" })
}

const meta = {
  title: "Components/Overlays/FormDialog",
  component: FormDialog,
  args: {
    open: false,
    onOpenChange: () => {},
    title: "",
    submitLabel: "",
    onSubmit: () => {},
    children: null,
  },
  render: () => <Example />,
} satisfies Meta<typeof FormDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Every create and edit form. On phones it fills the screen. */
export const Default: Story = { play: open }

/** The lines above and below the fields appear only while more can be scrolled. */
export const LongContent: Story = {
  render: () => <Example long />,
  play: async (context) => {
    await open(context)
    await waitFor(() =>
      expect(
        screen.getByRole("group", { name: "Scrollable content" })
      ).toHaveClass("border-b-border")
    )
  },
}

/** A failed submit moves focus to the first field with an error. */
export const InvalidSubmit: Story = {
  play: async (context) => {
    await open(context)
    const dialog = screen.getByRole("dialog")
    await context.userEvent.click(
      dialog.querySelector<HTMLElement>("button[type=submit]")!
    )
    const input = screen.getByRole("textbox", { name: /Name \(English\)/ })
    await waitFor(() => expect(input).toHaveFocus())
    await expect(input).toHaveAccessibleDescription("Enter the school name.")
  },
}

/** Closing with unsaved changes asks first, however the dialog is closed. */
export const UnsavedChanges: Story = {
  play: async (context) => {
    await open(context)
    await context.userEvent.type(
      screen.getByRole("textbox", { name: /Name \(English\)/ }),
      "Sisowath"
    )
    await context.userEvent.keyboard("{Escape}")
    await screen.findByRole("alertdialog", { name: "Discard changes?" })
    await context.userEvent.click(
      screen.getByRole("button", { name: "Keep editing" })
    )
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    await expect(
      screen.getByRole("textbox", { name: /Name \(English\)/ })
    ).toHaveValue("Sisowath")
  },
}

/** Problems the server reports go above the fields. */
export const ServerError: Story = {
  render: () => <Example error="A school with this name already exists." />,
  play: open,
}

export const Saving: Story = {
  render: () => <Example isPending />,
  play: open,
}
