import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor } from "storybook/test"

import {
  SearchableSelect,
  type SearchableSelectOption,
  type SearchableSelectProps,
} from "./SearchableSelect"

const SCHOOLS: SearchableSelectOption[] = [
  { value: "1", label: "Bak Touk High School", description: "Phnom Penh" },
  { value: "2", label: "Hun Sen Angkor", description: "Siem Reap" },
  { value: "3", label: "Closed school", disabled: true },
  { value: "4", label: "Net Yang High School", description: "Battambang" },
  { value: "5", label: "វិទ្យាល័យ ព្រះស៊ីសុវត្ថិ", description: "ភ្នំពេញ" },
  ...Array.from({ length: 15 }, (_, i) => ({
    value: `more-${i}`,
    label: `School ${i + 1}`,
  })),
]

function Example(props: Partial<SearchableSelectProps>) {
  const [value, setValue] = useState(props.value ?? "")
  return (
    <SearchableSelect
      options={SCHOOLS}
      placeholder="Any school"
      searchPlaceholder="Search schools"
      className="max-w-xs"
      {...props}
      value={value}
      onChange={setValue}
    />
  )
}

const meta = {
  title: "Components/Forms/SearchableSelect",
  component: SearchableSelect,
  parameters: { surface: "card" },
  args: { options: SCHOOLS, onChange: () => {} },
  render: (args) => <Example {...args} />,
} satisfies Meta<typeof SearchableSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Open: Story = {
  args: { value: "2" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Any school" }))
    await expect(
      await screen.findByRole("option", { name: /Hun Sen Angkor/ })
    ).toHaveAttribute("aria-selected", "true")
  },
}

/** Arrow keys skip disabled options; Enter picks; focus returns to the control. */
export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Any school" })
    trigger.focus()
    await userEvent.keyboard("{ArrowDown}")
    const search = await screen.findByRole("combobox", {
      name: "Search schools",
    })
    await waitFor(() => expect(search).toHaveFocus())
    const active = () =>
      document.getElementById(search.getAttribute("aria-activedescendant")!)

    await expect(active()).toHaveTextContent("Bak Touk")
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expect(active()).toHaveTextContent("Net Yang")
    await userEvent.keyboard("{End}")
    await expect(active()).toHaveTextContent("School 15")
    await userEvent.keyboard("{Home}")
    await expect(active()).toHaveTextContent("Bak Touk")

    await userEvent.type(search, "siem")
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(trigger).toHaveTextContent("Hun Sen Angkor"))
    await waitFor(() => expect(trigger).toHaveFocus())

    await userEvent.keyboard("{ArrowDown}")
    await screen.findByRole("listbox")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
  },
}

/** The clear button is its own control, next to the trigger. */
export const Clear: Story = {
  args: { value: "2" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear Hun Sen Angkor" })
    )
    const trigger = canvas.getByRole("combobox", { name: "Any school" })
    await expect(trigger).toHaveTextContent("Any school")
    await expect(trigger).toHaveFocus()
  },
}

export const NoResults: Story = {
  args: { emptyMessage: "No schools match." },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Any school" }))
    await userEvent.type(
      await screen.findByRole("combobox", { name: "Search schools" }),
      "zzz"
    )
    await expect(screen.getByText("No schools match.")).toBeVisible()
  },
}

export const Disabled: Story = { args: { value: "2", disabled: true } }
