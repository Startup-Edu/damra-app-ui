import type { Meta, StoryObj } from "@storybook/react-vite"
import { Link } from "@tanstack/react-router"
import { Download, Plus } from "lucide-react"
import { expect, fn } from "storybook/test"

import { Button } from "./button"

const meta = {
  title: "Components/Actions/Button",
  component: Button,
  args: { children: "Save changes", onClick: fn() },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "ghost", "destructive", "link"],
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/**
 * One `default` button per view: the thing people came to do. Everything else is
 * `secondary` or `ghost`. `destructive` is only for the last click of a delete.
 */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Add school</Button>
      <Button variant="secondary">Export</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="link">View details</Button>
    </div>
  ),
}

/** 36px is standard. `sm` and `xs` are for tight rows; all grow to 44px on touch. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="lg">Large</Button>
      <Button>Default</Button>
      <Button size="sm">Small</Button>
      <Button size="xs">Extra small</Button>
      <Button size="icon" aria-label="Add">
        <Plus />
      </Button>
      <Button size="icon-sm" variant="secondary" aria-label="Add">
        <Plus />
      </Button>
    </div>
  ),
}

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Plus />
        Add school
      </Button>
      <Button variant="secondary">
        <Download />
        Export CSV
      </Button>
    </div>
  ),
}

/** The spinner takes the place of the icon and the button stops taking clicks. */
export const Loading: Story = {
  args: { loading: true },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}>
        <Plus />
        Saving
      </Button>
      <Button {...args} variant="secondary">
        Refresh
      </Button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Saving" })
    await expect(button).toBeDisabled()
    button.click()
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const Disabled: Story = { args: { disabled: true } }

/** `asChild` gives a link the button's look; it stays a real link. */
export const AsLink: Story = {
  render: () => (
    <Button asChild variant="secondary">
      <Link to="/dashboard">Go to dashboard</Link>
    </Button>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Go to dashboard" })
    ).toBeVisible()
  },
}

export const Khmer: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>រក្សាទុកការផ្លាស់ប្តូរ</Button>
      <Button variant="secondary">បោះបង់</Button>
    </div>
  ),
}
