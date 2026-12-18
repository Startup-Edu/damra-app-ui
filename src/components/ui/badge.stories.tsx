import type { Meta, StoryObj } from "@storybook/react-vite"

import { Badge } from "./badge"
import { ActiveBadge, StatusBadge, type StatusMap } from "./shared/StatusBadge"

const meta = {
  title: "Components/Display/Badge",
  component: Badge,
  parameters: { surface: "card" },
  args: { children: "Scheduled" },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "neutral",
        "info",
        "warning",
        "success",
        "destructive",
        "brand",
      ],
    },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** A tone means the same thing on every screen, and always comes with a word. */
export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Draft</Badge>
      <Badge variant="info">Scheduled</Badge>
      <Badge variant="warning">Pending review</Badge>
      <Badge variant="success">Approved</Badge>
      <Badge variant="destructive">Rejected</Badge>
      <Badge variant="brand">New</Badge>
    </div>
  ),
}

const EXAM_STATUS: StatusMap<"UPCOMING" | "IN_PROGRESS" | "COMPLETED"> = {
  UPCOMING: { label: "Upcoming", variant: "neutral" },
  IN_PROGRESS: { label: "In progress", variant: "warning" },
  COMPLETED: { label: "Completed", variant: "success" },
}

/**
 * `StatusBadge` turns an API status into a word and a tone. The feature owns the
 * map; a status missing from it still shows, in grey.
 */
export const FromStatusMap: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge status="UPCOMING" map={EXAM_STATUS} />
      <StatusBadge status="IN_PROGRESS" map={EXAM_STATUS} />
      <StatusBadge status="COMPLETED" map={EXAM_STATUS} />
      <ActiveBadge active />
      <ActiveBadge active={false} />
    </div>
  ),
}

export const Khmer: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="warning">កំពុងរង់ចាំ</Badge>
      <Badge variant="success">បានអនុម័ត</Badge>
    </div>
  ),
}
