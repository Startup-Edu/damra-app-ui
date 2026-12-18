import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Loader2, GraduationCap } from "lucide-react"
import { useState } from "react"
import { Label } from "@/components/ui/label"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import type { StudentVerificationItem } from "../_types/studentVerification.types"

interface ApproveVerificationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: StudentVerificationItem | null
  /** schoolId: the student's school (null = not set). */
  onConfirm: (schoolId: string | null) => void
  isLoading?: boolean
}

export function ApproveVerificationModal({
  open,
  onOpenChange,
  item,
  onConfirm,
  isLoading = false,
}: ApproveVerificationModalProps) {
  const [schoolId, setSchoolId] = useState("")
  useResetOnOpen(open, item, () => setSchoolId(""))
  if (!item) return null

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-6" />
          </div>
          <AlertDialogTitle className="text-lg font-bold">
            Approve Student Verification?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs leading-relaxed text-muted-foreground">
            Approving this request will verify the student status and grant
            access to grade-restricted exams.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Verification Summary Card */}
        <div className="my-2 flex flex-col gap-2.5 rounded-xl border border-border/80 bg-muted/40 p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Student Name:</span>
            <span className="font-semibold text-foreground">
              {item.full_name}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">User Account:</span>
            <span className="font-medium text-foreground">
              {item.user?.email || "N/A"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Target Grade:</span>
            <Badge
              variant="outline"
              className="gap-1 border-primary/30 py-0.5 font-medium text-primary"
            >
              <GraduationCap className="size-3" />
              {item.grade?.name_en || item.grade?.name_kh || "N/A"}
            </Badge>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="approve-school" className="text-xs font-semibold">
            Student's school{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>
          <SchoolSelect
            id="approve-school"
            value={schoolId}
            onChange={(id) => setSchoolId(id)}
            placeholder="Select the school on the ID card…"
            disabled={isLoading}
          />
          <p className="text-[10px] text-muted-foreground">
            Gives the student access to that school's private exams and
            contests.
          </p>
        </div>

        <AlertDialogFooter className="mt-2">
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              onConfirm(schoolId || null)
            }}
            disabled={isLoading}
            className="bg-emerald-600 font-medium text-white hover:bg-emerald-700"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Approving...
              </>
            ) : (
              "Confirm Approval"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
