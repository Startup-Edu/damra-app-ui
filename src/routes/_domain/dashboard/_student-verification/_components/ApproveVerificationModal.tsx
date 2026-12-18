import { useState } from "react"
import { Field } from "@/components/ui/field"
import {
  DescriptionItem,
  DescriptionList,
  FormDialog,
} from "@/components/ui/shared"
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
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title="Approve this student?"
      description="They can then join exams that are limited to their grade."
      onSubmit={() => onConfirm(schoolId || null)}
      isPending={isLoading}
      submitLabel="Approve"
    >
      <DescriptionList>
        <DescriptionItem label="Student">{item.full_name}</DescriptionItem>
        <DescriptionItem label="Grade">
          {item.grade?.name_en || item.grade?.name_kh}
        </DescriptionItem>
        <DescriptionItem label="Account" className="sm:col-span-2">
          {item.user?.email}
        </DescriptionItem>
      </DescriptionList>

      <Field
        label="School (optional)"
        hint="Opens that school's private exams and contests to the student."
      >
        <SchoolSelect
          value={schoolId}
          onChange={(id) => setSchoolId(id)}
          placeholder="Select the school on the ID card"
        />
      </Field>
    </FormDialog>
  )
}
