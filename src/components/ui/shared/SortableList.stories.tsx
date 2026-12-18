import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor } from "storybook/test"

import { CheckRow } from "./CheckRow"
import { SortableList } from "./SortableList"

const PACKAGES = [
  { id: "a", title: "Fractions", facts: "Free · 10 questions per session" },
  { id: "b", title: "សមីការ", facts: "50 coins · 20 questions per session" },
  { id: "c", title: "Geometry", facts: "Free · 10 questions per session" },
]

const meta = {
  title: "Components/Forms/Picking and ordering",
  parameters: { surface: "card" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Picking several from a list. Use `SearchableSelect` to pick one. */
export const Pick: Story = {
  render: function Render() {
    const [picked, setPicked] = useState(["a"])
    return (
      <div className="max-w-lg space-y-1">
        {PACKAGES.map(({ id, title, facts }) => (
          <CheckRow
            key={id}
            checked={picked.includes(id)}
            disabled={id === "c"}
            onCheckedChange={(checked) =>
              setPicked((ids) =>
                checked ? [...ids, id] : ids.filter((other) => other !== id)
              )
            }
          >
            <span className="block font-medium">{title}</span>
            <span className="block text-xs text-muted-foreground">
              {id === "c" ? "Used in Unit 2" : facts}
            </span>
          </CheckRow>
        ))}
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("សមីការ"))
    await expect(canvas.getByRole("checkbox", { name: /សមីការ/ })).toBeChecked()
    await expect(
      canvas.getByRole("checkbox", { name: /Geometry/ })
    ).toBeDisabled()
  },
}

/** Putting picked things in order. Drag, use the arrow buttons, or the keyboard. */
export const Order: Story = {
  render: function Render() {
    const [items, setItems] = useState(PACKAGES)
    return (
      <div className="max-w-lg">
        <SortableList
          items={items}
          onReorder={setItems}
          onRemove={(item) => setItems(items.filter((i) => i !== item))}
          getLabel={(item) => item.title}
          renderItem={(item) => (
            <>
              <div className="font-medium">{item.title}</div>
              <div className="text-xs text-muted-foreground">{item.facts}</div>
            </>
          )}
        />
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const order = () =>
      canvas
        .getAllByRole("button", { name: /^Reorder/ })
        .map((b) => b.ariaLabel?.replace("Reorder ", ""))

    await userEvent.click(
      canvas.getByRole("button", { name: "Move Geometry up" })
    )
    await expect(order()).toEqual(["Fractions", "Geometry", "សមីការ"])

    canvas.getByRole("button", { name: "Reorder Fractions" }).focus()
    await userEvent.keyboard(" ")
    await waitFor(() =>
      expect(document.body).toHaveTextContent("was moved over droppable area a")
    )
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() =>
      expect(document.body).toHaveTextContent("was moved over droppable area c")
    )
    await userEvent.keyboard(" ")
    await waitFor(() =>
      expect(order()).toEqual(["Geometry", "Fractions", "សមីការ"])
    )

    await userEvent.click(
      canvas.getByRole("button", { name: "Remove Geometry" })
    )
    await expect(order()).toEqual(["Fractions", "សមីការ"])
  },
}
