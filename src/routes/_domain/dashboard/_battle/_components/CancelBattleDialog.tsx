import { useState } from "react"
import { AlertTriangle, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { useCancelBattleMutation } from "../_hooks/useBattles"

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
  const cancel = useCancelBattleMutation()

  useResetOnOpen(open, battle, () => {
    setReason("")
    setError("")
  })

  const refund = battle ? battle.entry_coins * battle.participants : 0

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!battle) return
    if (reason.trim().length < 3)
      return setError("Please give a short reason for the audit log.")
    cancel.mutate(
      { id: battle.id, reason: reason.trim() },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => setError(err.message),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-115">
        <form
          data-base-ui-swipe-ignore=""
          onSubmit={submit}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>Cancel battle {battle?.room_code}</DialogTitle>
            <DialogDescription>
              {refund > 0
                ? `Each of the ${battle?.participants} player(s) gets their ${battle?.entry_coins}-coin entry fee back (${refund} coins in total).`
                : "This battle has no entry fee, so there is nothing to refund."}{" "}
              This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Reason</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              maxLength={500}
              placeholder="e.g. Room stuck after an app crash"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={cancel.isPending}
            />
          </div>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs font-medium">{error}</p>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={cancel.isPending}
            >
              Keep battle
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={cancel.isPending}
            >
              {cancel.isPending && (
                <Loader2 className="mr-2 size-3.5 animate-spin" />
              )}
              {refund > 0 ? "Cancel & refund" : "Cancel battle"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
