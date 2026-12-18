import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { Checkbox } from "./checkbox"
import { DateRangePicker } from "./date-range-picker"
import { Field, FieldGroup, FieldSet } from "./field"
import { Input } from "./input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"
import { SearchableSelect } from "./shared/SearchableSelect"
import { Switch } from "./switch"
import { Textarea } from "./textarea"

const meta = {
  title: "Components/Forms/Field",
  component: Field,
  parameters: { surface: "card" },
  args: {
    label: "School name",
    hint: "As written on the school gate.",
    required: true,
    children: <Input placeholder="Sisowath High School" />,
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

/** The label, hint and required state reach the control without any wiring. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: /School name/ })
    await expect(input).toHaveAccessibleDescription(
      "As written on the school gate."
    )
    await expect(input).toBeRequired()
  },
}

/** The error takes the hint's place and says how to fix it. */
export const WithError: Story = {
  args: { error: "Enter the school name." },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: /School name/ })
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription("Enter the school name.")
  },
}

const PROVINCES = ["Phnom Penh", "Siem Reap", "Battambang"].map((p) => ({
  value: p,
  label: p,
}))

function EveryControlForm({ error }: { error?: string }) {
  const [province, setProvince] = useState("")
  return (
    <div className="max-w-2xl space-y-6">
      <FieldGroup>
        <Field label="Name (English)" required error={error}>
          <Input />
        </Field>
        <Field label="Name (Khmer)" required error={error}>
          <Input placeholder="វិទ្យាល័យ ស៊ីសុវត្ថិ" />
        </Field>
        <Field label="Province" hint="Used for filtering." error={error}>
          <SearchableSelect
            options={PROVINCES}
            value={province}
            onChange={setProvince}
          />
        </Field>
        <Field label="Grade" error={error}>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select a grade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="11">Grade 11</SelectItem>
              <SelectItem value="12">Grade 12</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Term dates" error={error}>
          <DateRangePicker onChange={() => {}} className="sm:w-full" />
        </Field>
      </FieldGroup>
      <Field label="Notes" error={error}>
        <Textarea />
      </Field>
      <FieldSet legend="Visibility">
        <Field
          label="Active"
          hint="Inactive schools can't be picked."
          orientation="horizontal"
        >
          <Switch defaultChecked />
        </Field>
        <Field label="Show on the public list" orientation="horizontal">
          <Checkbox defaultChecked />
        </Field>
      </FieldSet>
    </div>
  )
}

/** `FieldGroup` puts fields side by side and stacks them on phones. */
export const EveryControl: Story = {
  render: () => <EveryControlForm />,
  play: async ({ canvas }) => {
    for (const name of [/Province/, /Grade/])
      await expect(canvas.getByRole("combobox", { name })).toBeVisible()
    await expect(canvas.getByRole("switch", { name: "Active" })).toBeChecked()
    await expect(
      canvas.getByRole("button", { name: "Term dates" })
    ).toBeVisible()
  },
}

export const EveryControlInvalid: Story = {
  render: () => <EveryControlForm error="This is required." />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("combobox", { name: /Province/ })
    ).toBeInvalid()
    await expect(canvas.getByRole("combobox", { name: /Grade/ })).toBeInvalid()
  },
}
