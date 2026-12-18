import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { FormDialog } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import type { Grade } from "./ListPage"

const EMPTY = { nameEn: "", nameKh: "", active: true }

const validate = (draft: typeof EMPTY) => ({
  nameEn: draft.nameEn.trim() ? undefined : "Enter the English name.",
  nameKh: draft.nameKh.trim() ? undefined : "Enter the Khmer name.",
})

export interface FormDialogExampleProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The record to edit; null adds a new one. */
  grade: Grade | null
  onSave: (values: typeof EMPTY) => void
}

export function FormDialogExample({
  open,
  onOpenChange,
  grade,
  onSave,
}: FormDialogExampleProps) {
  const initial = grade
    ? { nameEn: grade.nameEn, nameKh: grade.nameKh, active: grade.active }
    : EMPTY
  // Name the draft's keys like the API's, so its messages land under the field.
  const { draft, errors, isDirty, set, check } = useFormDraft(
    open,
    grade,
    initial,
    validate
  )

  const handleSubmit = () => {
    if (!check()) return
    // With an API, take onError and serverError from the hook as well:
    //   save.mutate(draft, { onSuccess: () => onOpenChange(false), onError })
    // and pass isPending={save.isPending} and error={serverError}.
    onSave(draft)
    onOpenChange(false)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={grade ? "Edit grade" : "Add grade"}
      description="Questions and exams can be limited to one grade."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      submitLabel={grade ? "Save changes" : "Add grade"}
    >
      <FieldGroup>
        <Field label="English name" required error={errors.nameEn}>
          <Input
            placeholder="Grade 12"
            value={draft.nameEn}
            onChange={(e) => set({ nameEn: e.target.value })}
          />
        </Field>
        <Field label="Khmer name" required error={errors.nameKh}>
          <Input
            placeholder="ថ្នាក់ទី ១២"
            value={draft.nameKh}
            onChange={(e) => set({ nameKh: e.target.value })}
          />
        </Field>
      </FieldGroup>
      <Field
        label="Active"
        hint="Inactive grades are hidden from students."
        orientation="horizontal"
      >
        <Switch
          checked={draft.active}
          onCheckedChange={(active) => set({ active })}
        />
      </Field>
    </FormDialog>
  )
}
