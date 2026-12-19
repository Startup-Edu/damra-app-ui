import { useState } from "react"
import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog } from "@/components/ui/shared"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { useCancelBattleMutation } from "../_hooks/useBattles"

const MAX_LENGTH = 500

interface Props {
  battle: {
    id: string
    room_code: string
    entry_coins: number
    participants: number
  } | null
  onOpenChange: (open: boolean) => void
}

export function CancelBattleDialog({ battle, onOpenChange }: Props) {
  const open = !!battle
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const [serverError, setServerError] = useState("")
  const cancel = useCancelBattleMutation()

  useResetOnOpen(open, battle, () => {
    setReason("")
    setError("")
    setServerError("")
  })

  const refund = battle ? battle.entry_coins * battle.participants : 0

  const handleSubmit = () => {
    if (!battle) return
    const trimmed = reason.trim()
    if (trimmed.length < 3) {
      setError("Enter a short reason (at least 3 characters) for the audit log.")
      return
    }
    setServerError("")
    cancel.mutate(
      { id: battle.id, reason: trimmed },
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
      title={`Cancel battle ${battle?.room_code ?? ""}?`}
      description={`${
        refund > 0
          ? `${battle?.participants === 1 ? "The player gets" : `Each of the ${battle?.participants} players gets`} their ${battle?.entry_coins}-coin entry fee back (${refund} coins in total).`
          : "This battle has no entry fee, so there is nothing to refund."
      } This can't be undone.`}
      onSubmit={handleSubmit}
      isDirty={!!reason.trim()}
      isPending={cancel.isPending}
      submitLabel={refund > 0 ? "Cancel & refund" : "Cancel battle"}
      submitVariant="destructive"
      cancelLabel="Keep battle"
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
          placeholder="e.g. Room stuck after an app crash"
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
