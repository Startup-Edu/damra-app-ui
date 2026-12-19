import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen } from "storybook/test"

import { ActionButton } from "./action-button"

const meta = {
  title: "Components/Actions/ActionButton",
  component: ActionButton,
  parameters: { surface: "card" },
  args: { actionType: "edit", onClick: fn() },
} satisfies Meta<typeof ActionButton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/**
 * Row actions in tables. All grey: colour would make every row shout. Only
 * delete turns red, and only under the pointer.
 */
export const AllTypes: Story = {
  render: () => (
    <div className="flex items-center gap-1">
      <ActionButton actionType="view" />
      <ActionButton actionType="edit" />
      <ActionButton actionType="key" />
      <ActionButton actionType="setting" />
      <ActionButton actionType="info" />
      <ActionButton actionType="delete" />
    </div>
  ),
}

/** Name the thing in the tooltip when the row has several similar buttons. */
export const Tooltip: Story = {
  args: { actionType: "delete", tooltip: "Delete Sisowath High School" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(
      canvas.getByRole("button", { name: "Delete Sisowath High School" })
    )
    await expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Delete Sisowath High School"
    )
  },
}

export const Disabled: Story = { args: { disabled: true } }
