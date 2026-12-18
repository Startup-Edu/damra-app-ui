import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { EXAM_STATUS_LABEL, type ExamStatus } from "../_types/exam.types"

// Neutral tints; the label always carries the meaning (never colour alone).
const TONE: Record<ExamStatus, string> = {
  UPCOMING: "border-border bg-muted text-foreground",
  REGISTRATION_OPEN:
    "border-sky-500/20 bg-sky-500/10 text-sky-800 dark:text-sky-200",
  IN_PROGRESS:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  COMPLETED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
  CANCELLED: "border-border bg-muted text-muted-foreground line-through",
}

export function ExamStatusBadge({
  status,
  className,
}: {
  status: ExamStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", TONE[status], className)}
    >
      {EXAM_STATUS_LABEL[status]}
    </Badge>
  )
}
