import { Badge } from "@/components/ui/badge"
import type { ContestStatus } from "../_types/contest.types"

const LABEL: Record<ContestStatus, string> = {
  DRAFT: "Draft",
  SCHEDULED: "Scheduled",
  LIVE: "Live",
  ENDED: "Ended",
  SETTLED: "Settled",
  CANCELLED: "Cancelled",
}

const TONE: Record<ContestStatus, string> = {
  DRAFT: "border-border bg-muted text-foreground",
  SCHEDULED: "border-sky-500/20 bg-sky-500/10 text-sky-800 dark:text-sky-200",
  LIVE: "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  ENDED:
    "border-violet-500/20 bg-violet-500/10 text-violet-800 dark:text-violet-200",
  SETTLED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
  CANCELLED: "border-border bg-muted text-muted-foreground",
}

/** Label always carries the meaning; the tint is secondary. */
export function ContestStatusBadge({ status }: { status: ContestStatus }) {
  return (
    <Badge variant="outline" className={`font-medium ${TONE[status]}`}>
      {status === "LIVE" && (
        <span
          className="mr-1 inline-block size-1.5 rounded-full bg-current"
          aria-hidden
        />
      )}
      {LABEL[status]}
    </Badge>
  )
}
