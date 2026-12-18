import { Badge } from "@/components/ui/badge"
import { BATTLE_STATUS_LABEL, type BattleStatus } from "../_types/battle.types"

const TONE: Record<BattleStatus, string> = {
  WAITING: "border-sky-500/20 bg-sky-500/10 text-sky-800 dark:text-sky-200",
  IN_PROGRESS:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  COMPLETED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
  CANCELLED: "border-border bg-muted text-muted-foreground",
}

/** Label always carries the meaning; the tint is secondary. */
export function BattleStatusBadge({ status }: { status: BattleStatus }) {
  return (
    <Badge variant="outline" className={`font-medium ${TONE[status]}`}>
      {BATTLE_STATUS_LABEL[status]}
    </Badge>
  )
}
