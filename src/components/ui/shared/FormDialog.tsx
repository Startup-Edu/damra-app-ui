import * as React from "react"

import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  type DialogSize,
} from "@/components/ui/dialog"
import { ConfirmationModal } from "./ConfirmationModal"

export interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  /** sm 440, md 560, lg 720, xl 960. On phones it is a sheet from the bottom. */
  size?: DialogSize
  onSubmit: () => unknown
  /** Asks before closing when there are unsaved changes. */
  isDirty?: boolean
  isPending?: boolean
  submitLabel: string
  submitDisabled?: boolean
  submitVariant?: "default" | "destructive"
  cancelLabel?: string
  /** Error from the server, shown above the fields. */
  error?: React.ReactNode
  /** Extra action at the start of the footer. */
  footerStart?: React.ReactNode
  children: React.ReactNode
}

/**
 * Create / edit dialog. Title and buttons stay in place while the fields
 * scroll, fields lock while saving, closing never loses changes silently, and a
 * failed submit moves focus to the first invalid field.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  onSubmit,
  isDirty = false,
  isPending = false,
  submitLabel,
  submitDisabled,
  submitVariant = "default",
  cancelLabel = "Cancel",
  error,
  footerStart,
  children,
}: FormDialogProps) {
  const [confirmDiscard, setConfirmDiscard] = React.useState(false)
  const formRef = React.useRef<HTMLFormElement>(null)
  const errorRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (error) errorRef.current?.scrollIntoView?.({ block: "nearest" })
  }, [error])

  /** After React has painted the errors. */
  const focusFirstInvalid = () =>
    requestAnimationFrame(() => {
      const control = formRef.current?.querySelector<HTMLElement>(
        "[aria-invalid=true]"
      )
      control?.focus()
      // The whole field, so its message isn't left behind the footer.
      control
        ?.closest("[data-slot=field]")
        ?.scrollIntoView?.({ block: "nearest" })
    })

  // Field errors from the server arrive when saving ends.
  const wasPending = React.useRef(false)
  React.useEffect(() => {
    if (wasPending.current && !isPending) focusFirstInvalid()
    wasPending.current = isPending
  }, [isPending])

  const requestClose = () => {
    if (isPending) return
    if (isDirty) setConfirmDiscard(true)
    else onOpenChange(false)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (isPending || submitDisabled) return
    await onSubmit()
    focusFirstInvalid()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        if (!next && (isPending || isDirty)) details.cancel()
        if (next) onOpenChange(true)
        else requestClose()
      }}
    >
      <DialogContent size={size}>
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
          <DialogBody>
            {/* Locks every field while saving; `inert` is for rich text. */}
            <fieldset
              disabled={isPending}
              inert={isPending}
              className="min-w-0 space-y-5"
            >
              {error && (
                <div ref={errorRef}>
                  <Alert variant="destructive">{error}</Alert>
                </div>
              )}
              {children}
            </fieldset>
          </DialogBody>
          <DialogFooter>
            {footerStart && <div className="sm:mr-auto">{footerStart}</div>}
            <Button
              type="button"
              variant="secondary"
              onClick={requestClose}
              disabled={isPending}
            >
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={submitVariant}
              loading={isPending}
              disabled={submitDisabled}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
      <ConfirmationModal
        open={open && confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="Discard changes?"
        description="What you entered will be lost."
        confirmText="Discard"
        cancelText="Keep editing"
        onConfirm={() => {
          setConfirmDiscard(false)
          onOpenChange(false)
        }}
      />
    </Dialog>
  )
}
