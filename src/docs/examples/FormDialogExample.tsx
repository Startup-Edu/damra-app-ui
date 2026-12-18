import { useState } from "react"

import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { FormDialog } from "@/components/ui/shared"
import { useResetOnOpen } from "@/hooks/use-on-change"
import type { Grade } from "./ListPage"

type Errors = Partial<Record<"nameEn" | "nameKh", string>>

const EMPTY = { nameEn: "", nameKh: "", active: true }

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
  const [draft, setDraft] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})

  useResetOnOpen(open, grade, () => {
    setDraft(initial)
    setErrors({})
  })

  const set = (change: Partial<typeof draft>) => {
    setDraft((d) => ({ ...d, ...change }))
    setErrors({})
  }

  const handleSubmit = () => {
    const found: Errors = {}
    if (!draft.nameEn.trim()) found.nameEn = "Enter the English name."
    if (!draft.nameKh.trim()) found.nameKh = "Enter the Khmer name."
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // With an API: save.mutate(draft, {
    //   onSuccess: () => onOpenChange(false),
    //   onError: (error) => setErrors(fieldErrors(error)),
    // }) and pass isPending={save.isPending}.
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
      isDirty={JSON.stringify(draft) !== JSON.stringify(initial)}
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
