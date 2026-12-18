import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog } from "@/components/ui/shared"
import { useResetOnOpen } from "@/hooks/use-on-change"
import type { StudentVerificationItem } from "../_types/studentVerification.types"

interface RejectVerificationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: StudentVerificationItem | null
  onConfirm: (reason: string) => void
  isLoading?: boolean
}

const MAX_LENGTH = 500

const PRESET_REASONS = [
  "Image is blurry or student ID card is unreadable.",
  "Student ID card is expired.",
  "Full name does not match the identity card provided.",
  "Grade selection does not match the grade on ID card.",
  "Invalid document or not an accredited student ID card.",
]

export function RejectVerificationModal({
  open,
  onOpenChange,
  item,
  onConfirm,
  isLoading = false,
}: RejectVerificationModalProps) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  useResetOnOpen(open, null, () => {
    setReason("")
    setError("")
  })

  if (!item) return null

  const changeReason = (next: string) => {
    setReason(next)
    setError("")
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Reject this request?"
      description={`${item.full_name} will see the reason and can send a new ID card.`}
      onSubmit={() => {
        const trimmed = reason.trim()
        if (trimmed) onConfirm(trimmed)
        else setError("Give a reason, so the student knows what to fix.")
      }}
      isDirty={!!reason.trim()}
      isPending={isLoading}
      submitLabel="Reject"
      submitVariant="destructive"
    >
      <div role="group" aria-label="Common reasons" className="space-y-1.5">
        <p className="text-sm font-medium">Common reasons</p>
        <div className="flex flex-col items-start gap-1.5">
          {PRESET_REASONS.map((preset) => (
            <Button
              key={preset}
              type="button"
              variant="secondary"
              size="sm"
              className="h-auto min-h-8 py-1 text-left whitespace-normal"
              onClick={() => changeReason(preset)}
            >
              {preset}
            </Button>
          ))}
        </div>
      </div>

      <Field
        label="Reason"
        required
        error={error}
        hint={`${reason.length} of ${MAX_LENGTH} characters`}
      >
        <Textarea
          rows={4}
          value={reason}
          onChange={(e) => changeReason(e.target.value)}
          maxLength={MAX_LENGTH}
        />
      </Field>
    </FormDialog>
  )
}
