import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { ChartCard } from "./ChartCard"

const meta = {
  title: "Components/Data/ChartCard",
  component: ChartCard,
} satisfies Meta<typeof ChartCard>

export default meta
type Story = StoryObj<typeof meta>

/** Switching between chart and table must not move or resize the card. */
export const ChartAndTable: Story = {
  args: {
    title: "Quizzes started vs completed",
    description: "Per day",
    data: Array.from({ length: 30 }, (_, i) => ({
      day: `2026-11-${String(i + 1).padStart(2, "0")}`,
      started: (i * 7) % 23,
      completed: (i * 5) % 17,
    })),
    series: [
      { key: "started", label: "Started", color: "var(--viz-1)" },
      { key: "completed", label: "Completed", color: "var(--viz-2)" },
    ],
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const card = canvasElement.querySelector("[data-slot=card]")!
    const title = canvas.getByRole("heading")
    const layout = () => ({
      height: card.getBoundingClientRect().height,
      titleTop: title.getBoundingClientRect().top,
    })
    const before = layout()

    await userEvent.click(canvas.getByRole("button", { name: "Table" }))
    await expect(canvas.getByRole("table")).toBeVisible()
    await expect(layout()).toEqual(before)

    await userEvent.click(canvas.getByRole("button", { name: "Chart" }))
    await expect(canvas.queryByRole("table")).toBeNull()
    await expect(layout()).toEqual(before)
  },
}
