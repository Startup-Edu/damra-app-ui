import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, waitFor, within } from "storybook/test"

import { DashboardPage } from "./examples/DashboardPage"
import { DetailPage } from "./examples/DetailPage"
import { ListPage } from "./examples/ListPage"
import { SettingsPage } from "./examples/SettingsPage"

/** Whole screens with made-up data. Each one's code is on its Patterns page. */
const meta = {
  title: "Patterns/Examples",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="bg-background p-5 text-foreground">
        <Story />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const List: Story = { render: () => <ListPage /> }

/** Add, edit and delete, the way a person would. */
export const ListInUse: Story = {
  render: () => <ListPage />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add grade" }))
    const dialog = within(await screen.findByRole("dialog"))
    const submit = dialog.getByRole("button", { name: "Add grade" })
    await userEvent.click(submit)
    const name = dialog.getByRole("textbox", { name: /English name/ })
    await waitFor(() => expect(name).toHaveFocus())
    await expect(name).toHaveAccessibleDescription("Enter the English name.")

    await userEvent.type(name, "Grade 6")
    await userEvent.type(
      dialog.getByRole("textbox", { name: /Khmer name/ }),
      "ថ្នាក់ទី ៦"
    )
    await userEvent.click(submit)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search grades" }),
      "Grade 6"
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Delete Grade 6" })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Delete grade" })
    )
    await expect(
      await canvas.findByText("No results for “Grade 6”")
    ).toBeVisible()
  },
}

export const Detail: Story = { render: () => <DetailPage /> }

export const Settings: Story = {
  render: () => <SettingsPage />,
  play: async ({ canvas, userEvent }) => {
    const save = canvas.getByRole("button", { name: "Save" })
    await expect(save).toBeDisabled()
    const winner = canvas.getByRole("textbox", { name: "Winner" })
    await userEvent.clear(winner)
    await expect(winner).toHaveAccessibleDescription(
      "Enter a whole number, 0 or more."
    )
    await userEvent.type(winner, "150")
    await userEvent.click(save)
    await expect(save).toBeDisabled()
  },
}

export const Dashboard: Story = { render: () => <DashboardPage /> }

export const DashboardLoading: Story = {
  render: () => <DashboardPage loading />,
}
