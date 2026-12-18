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
import { useRejectTeacherMutation } from "../_hooks/useTeacherApplications"
import type { TeacherApplication } from "../_types/teacherApplication.types"

interface Props {
  application: TeacherApplication | null
  onOpenChange: (open: boolean) => void
}

/** Reject a pending application, or revoke an approved teacher. The reason is emailed to them. */
export function RejectTeacherDialog({ application, onOpenChange }: Props) {
  const open = !!application
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const reject = useRejectTeacherMutation()
  const revoking = application?.approval_status === "APPROVED"

  useResetOnOpen(open, application, () => {
    setReason("")
    setError("")
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!application) return
    if (reason.trim().length < 3)
      return setError("Please give a short reason — the teacher will see it.")
    reject.mutate(
      { id: application.id, reason: reason.trim() },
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
            <DialogTitle>
              {revoking ? "Revoke teacher access" : "Reject application"}
            </DialogTitle>
            <DialogDescription>
              {application?.name} ({application?.email})
              {revoking
                ? " will be signed out and can no longer use the dashboard."
                : " will not be able to sign in."}{" "}
              We email them the reason below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">Reason</Label>
            <Textarea
              id="reject-reason"
              rows={3}
              maxLength={500}
              placeholder="e.g. We couldn't confirm you teach at this school."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={reject.isPending}
            />
            <p className="text-right text-[10px] text-muted-foreground">
              {reason.length}/500
            </p>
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
              disabled={reject.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={reject.isPending}
            >
              {reject.isPending && (
                <Loader2 className="mr-2 size-3.5 animate-spin" />
              )}
              {revoking ? "Revoke access" : "Reject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
