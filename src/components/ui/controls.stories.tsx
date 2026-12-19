import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor } from "storybook/test"

import { Checkbox } from "./checkbox"
import { DateRangePicker, type DateRangeValue } from "./date-range-picker"
import { ImageUpload } from "./image-upload"
import { Input } from "./input"
import { SearchInput } from "./search-input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"
import { RadioGroup, RadioRow } from "./radio-group"
import { Switch } from "./switch"
import { Textarea } from "./textarea"

const meta = {
  title: "Components/Forms/Controls",
  parameters: { surface: "card" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Same height, border, focus ring and error colour for every control. */
export const TextInput: Story = {
  render: () => (
    <div className="grid max-w-sm gap-3">
      <Input aria-label="Empty" placeholder="Placeholder" />
      <Input aria-label="Filled" defaultValue="Sisowath High School" />
      <Input aria-label="Khmer" defaultValue="វិទ្យាល័យ ព្រះស៊ីសុវត្ថិ" />
      <Input aria-label="Invalid" aria-invalid defaultValue="not-a-link" />
      <Input aria-label="Disabled" disabled defaultValue="Read only" />
    </div>
  ),
  play: async ({ canvas }) => {
    const filled = canvas.getByRole("textbox", { name: "Filled" })
    const invalid = canvas.getByRole("textbox", { name: "Invalid" })
    const border = (el: Element) => getComputedStyle(el).borderColor
    const atRest = border(filled)
    const red = border(invalid)

    filled.focus()
    await waitFor(() => expect(border(filled)).not.toBe(atRest))

    // Focus must never hide an error.
    invalid.focus()
    await waitFor(() => expect(border(filled)).toBe(atRest))
    await expect(border(invalid)).toBe(red)
    invalid.blur()
  },
}

export const MultiLine: Story = {
  render: () => (
    <Textarea
      aria-label="Explanation"
      placeholder="Explain the answer"
      className="max-w-sm"
    />
  ),
}

/** One of a few choices that should all be visible. */
export const Radio: Story = {
  render: () => (
    <RadioGroup aria-label="Correct answer" defaultValue="true">
      <RadioRow value="true">True</RadioRow>
      <RadioRow value="false">False</RadioRow>
    </RadioGroup>
  ),
}

/** Use `Select` for up to about seven options, `SearchableSelect` for more. */
export const ShortSelect: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Status" className="w-48">
        <SelectValue placeholder="Any status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="active">Active</SelectItem>
        <SelectItem value="inactive">Inactive</SelectItem>
      </SelectContent>
    </Select>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Status" })
    trigger.focus()
    await userEvent.keyboard("{ArrowDown}")
    await screen.findByRole("option", { name: "Inactive" })
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await waitFor(() => expect(trigger).toHaveTextContent("Inactive"))
  },
}

export const CheckboxAndSwitch: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Checkbox aria-label="Off" />
      <Checkbox aria-label="On" defaultChecked />
      <Checkbox aria-label="Disabled" disabled />
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
      <Switch aria-label="Small" size="sm" defaultChecked />
      <Switch aria-label="Disabled" disabled />
    </div>
  ),
}

function SearchExample() {
  const [value, setValue] = useState("")
  return (
    <SearchInput
      value={value}
      onValueChange={setValue}
      placeholder="Search schools"
      containerClassName="max-w-xs"
    />
  )
}

/** Escape or the cross clears it. */
export const Search: Story = {
  render: () => <SearchExample />,
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("searchbox", { name: "Search schools" })
    await userEvent.type(box, "siso{Escape}")
    await expect(box).toHaveValue("")
    await userEvent.type(box, "siso")
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }))
    await expect(box).toHaveValue("")
    await expect(box).toHaveFocus()
  },
}

function DatesExample() {
  const [value, setValue] = useState<DateRangeValue | undefined>({
    startDate: "2026-12-07",
    endDate: "2026-12-11",
  })
  return (
    <DateRangePicker
      value={value}
      onChange={setValue}
      placeholder="Submitted date"
    />
  )
}

/** "Dec 14, 2026" in the month the calendar opens on. */
const thisMonth = (day: number) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), day).toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric", year: "numeric" }
  )
}

export const DateRange: Story = {
  render: () => <DatesExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /^Submitted date/ })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: thisMonth(14) })
    )
    await userEvent.click(screen.getByRole("button", { name: thisMonth(16) }))
    await expect(screen.getByText("3 days")).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Apply" }))
    await expect(
      canvas.getByRole("button", {
        name: `Submitted date: ${thisMonth(14).split(",")[0]} – ${thisMonth(16)}`,
      })
    ).toBeVisible()
  },
}

/** Drag an image in, choose one, or paste a link. Compressed in the browser. */
export const Image: Story = {
  render: () => (
    <div className="grid max-w-md gap-6">
      <ImageUpload label="Cover image" description="Shown in the app" />
      <ImageUpload
        label="Logo"
        value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='18' fill='%23c93f00'/%3E%3C/svg%3E"
      />
    </div>
  ),
}
