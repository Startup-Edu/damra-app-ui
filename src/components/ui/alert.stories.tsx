import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { Alert, AlertDescription, AlertTitle } from "./alert"
import { Button } from "./button"

const meta = {
  title: "Components/Feedback/Alert",
  component: Alert,
  args: { children: "Registration closes tomorrow at 17:00." },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Tones: Story = {
  render: () => (
    <div className="space-y-3">
      <Alert>Only admins can see this page.</Alert>
      <Alert variant="info">3 teachers are waiting for approval.</Alert>
      <Alert variant="success">All answers are graded.</Alert>
      <Alert variant="warning">This exam has no questions yet.</Alert>
      <Alert variant="destructive">A school with this name exists.</Alert>
    </div>
  ),
}

export const WithTitle: Story = {
  render: () => (
    <Alert variant="info">
      <AlertTitle>Waiting for settlement</AlertTitle>
      <AlertDescription>
        Prizes are paid a few minutes after the contest ends.
      </AlertDescription>
    </Alert>
  ),
}

/** On phones the action moves under the text. */
export const WithAction: Story = {
  render: () => (
    <Alert
      variant="warning"
      action={
        <Button size="sm" variant="secondary">
          Review
        </Button>
      }
    >
      <AlertTitle>12 student verifications awaiting review</AlertTitle>
      <AlertDescription>
        Students can't take exams until their ID card is checked.
      </AlertDescription>
    </Alert>
  ),
}

/** Errors are announced straight away; the other tones wait their turn. */
export const ErrorIsAnnounced: Story = {
  args: { variant: "destructive", children: "Could not save the school." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Could not save the school."
    )
  },
}
