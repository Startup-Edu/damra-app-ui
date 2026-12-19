import { StatusBadge, type StatusMap } from "@/components/ui/shared"
import { BATTLE_STATUS_LABEL, type BattleStatus } from "../_types/battle.types"

const STATUS: StatusMap<BattleStatus> = {
  WAITING: { label: BATTLE_STATUS_LABEL.WAITING, variant: "info" },
  IN_PROGRESS: { label: BATTLE_STATUS_LABEL.IN_PROGRESS, variant: "warning" },
  COMPLETED: { label: BATTLE_STATUS_LABEL.COMPLETED, variant: "success" },
  CANCELLED: { label: BATTLE_STATUS_LABEL.CANCELLED, variant: "neutral" },
}

export const BattleStatusBadge = ({ status }: { status: BattleStatus }) => (
  <StatusBadge status={status} map={STATUS} />
)
