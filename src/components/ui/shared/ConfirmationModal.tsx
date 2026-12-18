import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export interface ConfirmationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Ask the question and name the thing: "Delete this school?" */
  title: string
  /** What happens next, and whether it can be undone. */
  description: React.ReactNode
  /** `destructive` and `warning` use the red button; the others the orange one. */
  variant?: "destructive" | "warning" | "info" | "default"
  /** The verb, not "OK" or "Yes". */
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  isPending?: boolean
}

/** Asks before something that can't be undone or that other people will notice. */
export function ConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  variant = "warning",
  confirmText = variant === "destructive" ? "Delete" : "Confirm",
  cancelText = "Cancel",
  onConfirm,
  isPending = false,
}: ConfirmationModalProps) {
  const cancelRef = React.useRef<HTMLButtonElement>(null)

  return (
    <Dialog
      open={open}
      // A tap beside it must not count as an answer.
      disablePointerDismissal
      onOpenChange={(next, details) => {
        if (isPending) details.cancel()
        else onOpenChange(next)
      }}
    >
      <DialogContent
        size="sm"
        role="alertdialog"
        showCloseButton={false}
        initialFocus={cancelRef}
      >
        <DialogHeader className="gap-2 group-data-size/dialog:pr-6">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose
            ref={cancelRef}
            disabled={isPending}
            render={<Button variant="secondary" />}
          >
            {cancelText}
          </DialogClose>
          <Button
            variant={
              variant === "destructive" || variant === "warning"
                ? "destructive"
                : "default"
            }
            loading={isPending}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
