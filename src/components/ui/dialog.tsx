import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollBody } from "@/components/ui/scroll-body"
import { XIcon } from "lucide-react"

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-scrim duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:duration-120 data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

const SIZES = {
  sm: "sm:max-w-[440px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[720px]",
  xl: "sm:max-w-[960px]",
}

export type DialogSize = keyof typeof SIZES

/**
 * Set a `size` and compose it from DialogHeader, DialogBody and DialogFooter:
 * the body scrolls, the rest stays put, and phones get the full screen.
 * For forms use FormDialog, which adds the rest of the behaviour.
 *
 * Without a `size` it is a plain padded box; only screens that have not moved
 * over yet use it that way.
 */
function DialogContent({
  className,
  children,
  size,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  size?: DialogSize
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-size={size}
        className={cn(
          "group/dialog fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 rounded-xl bg-popover text-sm text-popover-foreground shadow-lg outline-none data-open:animate-in data-open:duration-200 data-open:ease-out data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:duration-120 data-closed:fade-out-0",
          size
            ? cn(
                "flex max-h-[calc(100dvh-4rem)] flex-col max-sm:inset-0 max-sm:max-h-none max-sm:translate-none max-sm:rounded-none sm:w-[calc(100%-2rem)]",
                SIZES[size]
              )
            : "grid max-w-[calc(100%-2rem)] gap-4 p-6 sm:max-w-md",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-3 right-3 text-muted-foreground"
              size="icon-sm"
              aria-label="Close"
            >
              <XIcon />
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1 pr-8 group-data-size/dialog:shrink-0 group-data-size/dialog:pt-5 group-data-size/dialog:pr-14 group-data-size/dialog:pb-4 group-data-size/dialog:pl-6 max-sm:group-data-size/dialog:pl-4",
        className
      )}
      {...props}
    />
  )
}

/** Scrolling middle of a sized dialog. */
function DialogBody({
  className,
  ...props
}: React.ComponentProps<typeof ScrollBody>) {
  return (
    <ScrollBody
      data-slot="dialog-body"
      className={cn("px-6 pt-1 pb-5 max-sm:px-4", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 group-data-size/dialog:shrink-0 group-data-size/dialog:px-6 group-data-size/dialog:py-4 max-sm:group-data-size/dialog:px-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
