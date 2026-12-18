import * as React from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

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
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {cancelText}
          </AlertDialogCancel>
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
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
