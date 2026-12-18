import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { expect, screen, waitFor } from "storybook/test"

import { Button } from "./button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { ConfirmationModal } from "./shared/ConfirmationModal"
import { DescriptionItem, DescriptionList } from "./shared/DescriptionList"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"

const meta = {
  title: "Components/Overlays/Overlays",
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function ConfirmExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Delete school
      </Button>
      <ConfirmationModal
        open={open}
        onOpenChange={setOpen}
        variant="destructive"
        title="Delete this school?"
        description="“Sisowath High School” will be removed for good. Students who picked it will have no school."
        onConfirm={() => setOpen(false)}
      />
    </>
  )
}

/**
 * Before anything that can't be undone. The title names the thing, the text says
 * what happens, and the button repeats the verb. Cancel has the focus first.
 */
export const Confirmation: Story = {
  render: () => <ConfirmExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete school" }))
    await screen.findByRole("alertdialog", { name: "Delete this school?" })
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus()
    )
  },
}

/** Read-only or one-off content. Forms use `FormDialog`. */
export const PlainDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">View details</Button>
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Audit entry</DialogTitle>
          <DialogDescription>
            What changed, and who changed it
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <DescriptionList>
            <DescriptionItem label="Action">School updated</DescriptionItem>
            <DescriptionItem label="When">18 Dec 2026, 09:12</DescriptionItem>
          </DescriptionList>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary">Copy</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "View details" }))
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Audit entry" })).toBeVisible()
    )
  },
}

/** For looking something up without losing your place in the list. */
export const SidePanel: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">Open wallet</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Wallet</SheetTitle>
          <SheetDescription>Balance and recent movements</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <DescriptionList>
            <DescriptionItem label="Balance">1,240 coins</DescriptionItem>
            <DescriptionItem label="Last change">Today</DescriptionItem>
          </DescriptionList>
        </SheetBody>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open wallet" }))
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Wallet" })).toBeVisible()
    )
  },
}

/** When a row has more than three actions. */
export const Menu: Story = {
  parameters: {
    a11y: {
      config: {
        // The page behind an open menu is hidden from screen readers on purpose;
        // Radix keeps the focus inside the menu until it closes.
        rules: [{ id: "aria-hidden-focus", enabled: false }],
      },
    },
  },
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" aria-label="More actions">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <Pencil />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "More actions" }))
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Delete" })).toBeVisible()
    )
  },
}

export const SmallPopover: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Options</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Options" className="p-4">
        Grid size and snapping options go here.
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Options" }))
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Options" })).toBeVisible()
    )
  },
}

/** Confirms what just happened. Nothing people must act on goes in a toast. */
export const Toast: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => toast.success("School added")}>
        Success
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.error("Couldn't delete the school", {
            description: "It is used by 3 quiz packages.",
          })
        }
      >
        Error
      </Button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Success" }))
    await waitFor(() => expect(screen.getByText("School added")).toBeVisible())
  },
}
