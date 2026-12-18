import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "./button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card"
import { DescriptionItem, DescriptionList } from "./shared/DescriptionList"

const meta = {
  title: "Components/Layout/Card",
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

/** White on the grey page is the whole effect: no border, no shadow. */
export const Default: Story = {
  render: () => (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Exam details</CardTitle>
        <CardDescription>
          Shown to students before they register
        </CardDescription>
        <CardAction>
          <Button size="sm" variant="secondary">
            Edit
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DescriptionList>
          <DescriptionItem label="Grade">Grade 12</DescriptionItem>
          <DescriptionItem label="Duration">90 minutes</DescriptionItem>
          <DescriptionItem label="Entry fee">Free</DescriptionItem>
          <DescriptionItem label="Location" />
        </DescriptionList>
      </CardContent>
    </Card>
  ),
}

export const WithFooter: Story = {
  render: () => (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Daily reward</CardTitle>
      </CardHeader>
      <CardContent>
        Players get 20 coins for their first quiz each day.
      </CardContent>
      <CardFooter>
        <Button>Save changes</Button>
        <Button variant="ghost">Reset</Button>
      </CardFooter>
    </Card>
  ),
}

/** Inside a card, group with a heading and space. A soft fill is the limit. */
export const GroupsInsideACard: Story = {
  render: () => (
    <Card className="max-w-xl">
      <CardContent className="space-y-6">
        <section>
          <h3 className="mb-3 text-sm font-semibold">Schedule</h3>
          <DescriptionList>
            <DescriptionItem label="Starts">12 Jan 2027, 08:00</DescriptionItem>
            <DescriptionItem label="Ends">12 Jan 2027, 10:00</DescriptionItem>
          </DescriptionList>
        </section>
        <section className="rounded-md bg-muted p-4">
          <h3 className="mb-1 text-sm font-semibold">Note from the teacher</h3>
          <p className="text-muted-foreground">Bring your student ID card.</p>
        </section>
      </CardContent>
    </Card>
  ),
}
