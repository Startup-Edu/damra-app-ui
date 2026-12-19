import { useState } from "react"
import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog } from "@/components/ui/shared"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { useCancelContestMutation } from "../_hooks/useContests"
import type { ContestItem } from "../_types/contest.types"

const MAX_LENGTH = 500

export function CancelContestDialog({
  contest,
  onOpenChange,
}: {
  contest: ContestItem | null
  onOpenChange: (o: boolean) => void
}) {
  const open = !!contest
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const [serverError, setServerError] = useState("")
  const cancel = useCancelContestMutation()

  useResetOnOpen(open, contest, () => {
    setReason("")
    setError("")
    setServerError("")
  })

  const handleSubmit = () => {
    if (!contest) return
    const trimmed = reason.trim()
    if (trimmed.length < 3) {
      setError("Enter a short reason (at least 3 characters) for the audit log.")
      return
    }
    setServerError("")
    cancel.mutate(
      { id: contest.id, reason: trimmed },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => setServerError(err.message),
      }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`Cancel "${contest?.title ?? ""}"?`}
      description={`${
        contest && contest.entry_fees_collected > 0
          ? `All ${contest.participant_count} ${contest.participant_count === 1 ? "player gets" : "players get"} their entry fee back (${contest.entry_fees_collected} coins). No prizes are paid.`
          : "Nobody has paid an entry fee, so nothing is refunded."
      } This can't be undone.`}
      onSubmit={handleSubmit}
      isDirty={!!reason.trim()}
      isPending={cancel.isPending}
      submitLabel="Cancel contest"
      submitVariant="destructive"
      cancelLabel="Keep contest"
      error={serverError}
    >
      <Field
        label="Reason"
        required
        error={error}
        hint={`${reason.length} of ${MAX_LENGTH} characters`}
      >
        <Textarea
          rows={3}
          maxLength={MAX_LENGTH}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            setError("")
          }}
        />
      </Field>
    </FormDialog>
  )
}
