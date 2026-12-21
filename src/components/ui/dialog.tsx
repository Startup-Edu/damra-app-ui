import * as React from "react"
import { Drawer } from "@base-ui/react/drawer"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollBody } from "@/components/ui/scroll-body"
import { useMediaQuery } from "@/hooks/use-mobile"
import { XIcon } from "lucide-react"

type Styled<Props> = Omit<Props, "className"> & { className?: string }

/** The current press began with a dropdown open, so it only closes that. */
let pressClosesDropdown = false

/**
 * A sheet that can be dragged away on phones, a box in the middle from 640px up.
 * To refuse a close, call `details.cancel()`: a dragged sheet then springs back.
 */
function Dialog({ onOpenChange, ...props }: Drawer.Root.Props) {
  return (
    <Drawer.Root
      onOpenChange={(open, details) => {
        // Escape or a press outside closes an open dropdown first.
        if (
          (details.reason === "escape-key" && details.event.defaultPrevented) ||
          (details.reason === "outside-press" && pressClosesDropdown)
        )
          details.cancel()
        else onOpenChange?.(open, details)
      }}
      {...props}
    />
  )
}

function DialogTrigger(props: Drawer.Trigger.Props) {
  return <Drawer.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogClose(props: Drawer.Close.Props) {
  return <Drawer.Close data-slot="dialog-close" {...props} />
}

const BOX =
  "sm:rounded-xl sm:transition-[opacity,scale] sm:data-ending-style:opacity-0 sm:data-starting-style:scale-98 sm:data-starting-style:opacity-0"

const SIZES = {
  sm: "sm:max-w-[440px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[720px]",
  xl: "sm:max-w-[960px]",
  /** Panel on the right: see sheet.tsx. */
  side: "sm:max-w-md sm:transition-[translate] sm:data-ending-style:translate-x-full sm:data-starting-style:translate-x-full",
}

export type DialogSize = Exclude<keyof typeof SIZES, "side">

/**
 * Set a `size` and compose it from DialogHeader, DialogBody and DialogFooter:
 * the body scrolls, the rest stays put.
 * For forms use FormDialog, which adds the rest of the behaviour.
 *
 * Without a `size` it is a plain padded box; only screens that have not moved
 * over yet use it that way.
 * Forms that don't ask before losing changes are marked `data-base-ui-swipe-ignore`:
 * they can only be dragged away by the handle or the title.
 */
function DialogContent({
  className,
  children,
  size,
  showCloseButton = true,
  ...props
}: Styled<Drawer.Popup.Props> & {
  size?: keyof typeof SIZES
  showCloseButton?: boolean
}) {
  const isPhone = useMediaQuery("(max-width: 639px)")

  return (
    <Drawer.VirtualKeyboardProvider>
      <Drawer.Portal>
        <Drawer.Backdrop
          data-slot="dialog-overlay"
          // Also behind a confirmation that opens over a dialog.
          forceRender
          className="fixed inset-0 z-50 bg-scrim opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0"
        />
        <Drawer.Viewport
          // Only the phone sheet can be dragged. The layout itself is all CSS, so
          // turning the phone doesn't lose what was typed.
          data-base-ui-swipe-ignore={isPhone ? undefined : ""}
          onPointerDownCapture={() => {
            pressClosesDropdown = !!document.querySelector(
              "[data-radix-popper-content-wrapper]"
            )
          }}
          className={cn(
            "fixed inset-0 z-50 flex items-end justify-center max-sm:pb-(--drawer-keyboard-inset,0px)",
            size === "side"
              ? "sm:items-stretch sm:justify-end"
              : "sm:items-center sm:p-4"
          )}
        >
          <Drawer.Popup
            data-slot="dialog-content"
            data-size={size}
            // On phones the first field would bring up the keyboard at once.
            initialFocus={isPhone ? undefined : true}
            className={cn(
              "group/dialog relative w-full bg-popover text-sm text-popover-foreground shadow-lg outline-none data-swiping:select-none",
              "max-sm:max-h-[92%] max-sm:[transform:translateY(max(0px,var(--drawer-swipe-movement-y)))] max-sm:rounded-t-xl max-sm:transition-transform max-sm:duration-300 max-sm:ease-[cubic-bezier(0.32,0.72,0,1)] max-sm:data-ending-style:[transform:translateY(100%)] max-sm:data-starting-style:[transform:translateY(100%)]",
              "sm:duration-200 sm:ease-out sm:data-ending-style:duration-120",
              size !== "side" && BOX,
              size
                ? cn("flex flex-col sm:max-h-full", SIZES[size])
                : "grid gap-4 p-6 max-sm:overflow-y-auto sm:max-w-md",
              className
            )}
            // Base UI keeps the arrow keys to itself; a sortable list needs them.
            onKeyDown={(event) => event.preventBaseUIHandler()}
            {...props}
          >
            {/* Dragging is an extra: the X, Escape and Cancel do the same. */}
            <div
              aria-hidden
              data-slot="dialog-handle"
              className="absolute top-0 left-1/2 z-10 flex h-5 w-24 -translate-x-1/2 cursor-grab touch-none justify-center pt-2 sm:hidden"
            >
              <div className="h-1 w-9 rounded-full bg-muted-foreground/40" />
            </div>
            {/* Marks the text that a mouse can select instead of dragging. */}
            <Drawer.Content className="contents">
              {children}
              {showCloseButton && (
                <DialogClose
                  render={
                    <Button
                      variant="ghost"
                      className="absolute top-3 right-3 text-muted-foreground"
                      size="icon-sm"
                      aria-label="Close"
                    />
                  }
                >
                  <XIcon />
                </DialogClose>
              )}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.VirtualKeyboardProvider>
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
        "flex flex-col-reverse gap-2 group-data-size/dialog:shrink-0 group-data-size/dialog:px-6 group-data-size/dialog:pt-4 group-data-size/dialog:pb-6 max-sm:group-data-size/dialog:px-4 max-sm:group-data-size/dialog:pb-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: Styled<Drawer.Title.Props>) {
  return (
    <Drawer.Title
      data-slot="dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: Styled<Drawer.Description.Props>) {
  return (
    <Drawer.Description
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
  DialogTitle,
  DialogTrigger,
}
