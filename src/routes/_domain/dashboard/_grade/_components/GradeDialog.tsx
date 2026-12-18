import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { FormDialog } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { numberError } from "@/lib/validation"
import {
  useCreateGradeMutation,
  useUpdateGradeMutation,
} from "../_hooks/useGrade"
import type { GradeItem } from "../_types/grade.types"

interface GradeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  grade: GradeItem | null
}

const toDraft = (g: GradeItem | null) => ({
  nameEn: g?.name_en ?? "",
  nameKh: g?.name_kh ?? "",
  gradeNumber: String(g?.grade_number ?? ""),
  sortOrder: String(g?.sort_order ?? 0),
  isActive: g?.is_active ?? true,
})

const validate = (draft: ReturnType<typeof toDraft>) => ({
  nameEn: draft.nameEn.trim() ? undefined : "Enter the English name.",
  nameKh: draft.nameKh.trim() ? undefined : "Enter the Khmer name.",
  gradeNumber: numberError(draft.gradeNumber, 1, 20),
  sortOrder: numberError(draft.sortOrder, 0),
})

export function GradeDialog({ open, onOpenChange, grade }: GradeDialogProps) {
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, grade, toDraft(grade), validate)
  const create = useCreateGradeMutation()
  const update = useUpdateGradeMutation()

  const handleSubmit = () => {
    if (!check()) return
    const data = {
      nameEn: draft.nameEn.trim(),
      nameKh: draft.nameKh.trim(),
      gradeNumber: Number(draft.gradeNumber),
      sortOrder: Number(draft.sortOrder),
      isActive: draft.isActive,
    }
    const options = { onSuccess: () => onOpenChange(false), onError }
    if (grade) update.mutate({ id: grade.id, data }, options)
    else create.mutate(data, options)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={grade ? "Edit grade" : "Add grade"}
      description="Learning paths and questions belong to a grade."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={create.isPending || update.isPending}
      submitLabel={grade ? "Save changes" : "Add grade"}
      error={serverError}
    >
      <FieldGroup>
        <Field label="English name" required error={errors.nameEn}>
          <Input
            placeholder="Grade 7"
            value={draft.nameEn}
            onChange={(e) => set({ nameEn: e.target.value })}
          />
        </Field>
        <Field label="Khmer name" required error={errors.nameKh}>
          <Input
            placeholder="ថ្នាក់ទី ៧"
            value={draft.nameKh}
            onChange={(e) => set({ nameKh: e.target.value })}
          />
        </Field>
        <Field label="Grade number" required error={errors.gradeNumber}>
          <Input
            type="number"
            min={1}
            max={20}
            placeholder="7"
            value={draft.gradeNumber}
            onChange={(e) => set({ gradeNumber: e.target.value })}
          />
        </Field>
        <Field
          label="Sort order"
          hint="Lower numbers come first."
          error={errors.sortOrder}
        >
          <Input
            type="number"
            min={0}
            value={draft.sortOrder}
            onChange={(e) => set({ sortOrder: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <Field
        label="Active"
        hint="Inactive grades are hidden from students."
        orientation="horizontal"
      >
        <Switch
          checked={draft.isActive}
          onCheckedChange={(isActive) => set({ isActive })}
        />
      </Field>
    </FormDialog>
  )
}
