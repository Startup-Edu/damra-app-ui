import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SearchableSelect } from "./SearchableSelect"
import { FormDialog, type FormDialogProps } from "./FormDialog"

function Example({
  long,
  children,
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
        {children}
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

/** Every create and edit form. On phones it is a sheet from the bottom. */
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

/** Drags the sheet down by its title, like a thumb would. */
async function dragDown() {
  const title = screen.getByRole("heading", { name: "Add school" })
  // Wait until the sheet has slid in.
  await Promise.all(document.getAnimations().map((a) => a.finished))
  const { x, y } = title.getBoundingClientRect()
  const touch = (type: string, dy: number) => {
    const points = [
      new Touch({
        identifier: 1,
        target: title,
        clientX: x + 5,
        clientY: y + 5 + dy,
      }),
    ]
    title.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: type === "touchend" ? [] : points,
        changedTouches: points,
      })
    )
    return new Promise(requestAnimationFrame)
  }
  await touch("touchstart", 0)
  for (let dy = 20; dy <= 300; dy += 20) await touch("touchmove", dy)
  await touch("touchend", 300)
}

const phone = { viewport: { value: "phone" } }

/** On a phone the sheet can be dragged away. */
export const PhoneDrag: Story = {
  globals: phone,
  play: async (context) => {
    await open(context)
    await dragDown()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

/** With unsaved changes it springs back and asks. */
export const PhoneDragWithChanges: Story = {
  globals: phone,
  play: async (context) => {
    await open(context)
    await context.userEvent.type(
      screen.getByRole("textbox", { name: /Name \(English\)/ }),
      "Sisowath"
    )
    await dragDown()
    await screen.findByRole("alertdialog", { name: "Discard changes?" })
  },
}

/** Escape, or a click beside an open list, closes the list and not the form. */
export const ListInsideForm: Story = {
  render: () => (
    <Example>
      <Field label="Province">
        <SearchableSelect
          value=""
          onChange={() => {}}
          options={[
            { value: "pp", label: "Phnom Penh" },
            { value: "sr", label: "Siem Reap" },
          ]}
        />
      </Field>
    </Example>
  ),
  play: async (context) => {
    await open(context)
    const select = screen.getByRole("combobox", { name: /Province/ })
    await context.userEvent.click(select)
    await screen.findByRole("option", { name: "Siem Reap" })
    await context.userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await expect(screen.getByRole("dialog")).toBeVisible()

    await context.userEvent.click(select)
    await screen.findByRole("option", { name: "Siem Reap" })
    await context.userEvent.click(
      document.querySelector("[data-base-ui-swipe-ignore]")!
    )
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await expect(screen.getByRole("dialog")).toBeVisible()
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
