import { StatusBadge, type StatusMap } from "@/components/ui/shared"
import { EXAM_STATUS_LABEL, type ExamStatus } from "../_types/exam.types"

const STATUS: StatusMap<ExamStatus> = {
  UPCOMING: { label: EXAM_STATUS_LABEL.UPCOMING, variant: "neutral" },
  REGISTRATION_OPEN: {
    label: EXAM_STATUS_LABEL.REGISTRATION_OPEN,
    variant: "info",
  },
  IN_PROGRESS: { label: EXAM_STATUS_LABEL.IN_PROGRESS, variant: "warning" },
  COMPLETED: { label: EXAM_STATUS_LABEL.COMPLETED, variant: "success" },
  CANCELLED: { label: EXAM_STATUS_LABEL.CANCELLED, variant: "neutral" },
}

export const ExamStatusBadge = ({ status }: { status: ExamStatus }) => (
  <StatusBadge status={status} map={STATUS} />
)
