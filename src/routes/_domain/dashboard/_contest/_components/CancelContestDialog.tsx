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
import { useCancelContestMutation } from "../_hooks/useContests"
import type { ContestItem } from "../_types/contest.types"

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
  const cancel = useCancelContestMutation()
  useResetOnOpen(open, contest, () => {
    setReason("")
    setError("")
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contest) return
    if (reason.trim().length < 3)
      return setError("Please give a short reason for the audit log.")
    cancel.mutate(
      { id: contest.id, reason: reason.trim() },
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
            <DialogTitle>Cancel “{contest?.title}”</DialogTitle>
            <DialogDescription>
              {contest && contest.entry_fees_collected > 0
                ? `All ${contest.participant_count} player(s) get their entry fee back (${contest.entry_fees_collected} coins). No prizes are paid.`
                : "Nobody has paid an entry fee, so nothing is refunded."}{" "}
              This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="contest-cancel-reason">Reason</Label>
            <Textarea
              id="contest-cancel-reason"
              rows={3}
              maxLength={500}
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
              Keep contest
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={cancel.isPending}
            >
              {cancel.isPending && (
                <Loader2 className="mr-2 size-3.5 animate-spin" />
              )}
              Cancel contest
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
