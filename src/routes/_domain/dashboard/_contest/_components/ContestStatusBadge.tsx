import { StatusBadge, type StatusMap } from "@/components/ui/shared"
import type { ContestStatus } from "../_types/contest.types"

const STATUS: StatusMap<ContestStatus> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  SCHEDULED: { label: "Scheduled", variant: "info" },
  LIVE: { label: "Live", variant: "warning" },
  ENDED: { label: "Ended", variant: "warning" },
  SETTLED: { label: "Settled", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "neutral" },
}

export const ContestStatusBadge = ({ status }: { status: ContestStatus }) => (
  <StatusBadge status={status} map={STATUS} />
)
