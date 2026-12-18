import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { FormDialog } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { numberError } from "@/lib/validation"
import {
  useCreateQuestionTypeMutation,
  useUpdateQuestionTypeMutation,
} from "../_hooks/useQuestiontype"
import type { QuestionTypeConfigItem } from "../_types/questiontype.types"

interface QuestiontypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  questiontype: QuestionTypeConfigItem | null
}

const toDraft = (q: QuestionTypeConfigItem | null) => ({
  code: q?.code ?? "",
  nameEn: q?.name_en ?? "",
  nameKh: q?.name_kh ?? "",
  descriptionEn: q?.description_en ?? "",
  descriptionKh: q?.description_kh ?? "",
  iconUrl: q?.icon_url ?? "",
  sortOrder: String(q?.sort_order ?? 0),
  isActive: q?.is_active ?? true,
})

const validate = (draft: ReturnType<typeof toDraft>) => ({
  code: draft.code.trim() ? undefined : "Enter a code, like MCQ.",
  nameEn: draft.nameEn.trim() ? undefined : "Enter the English name.",
  nameKh: draft.nameKh.trim() ? undefined : "Enter the Khmer name.",
  sortOrder: numberError(draft.sortOrder, 0),
})

export function QuestiontypeDialog({
  open,
  onOpenChange,
  questiontype,
}: QuestiontypeDialogProps) {
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, questiontype, toDraft(questiontype), validate)
  const create = useCreateQuestionTypeMutation()
  const update = useUpdateQuestionTypeMutation()

  const handleSubmit = () => {
    if (!check()) return
    const data = {
      code: draft.code.trim().toUpperCase(),
      nameEn: draft.nameEn.trim(),
      nameKh: draft.nameKh.trim(),
      descriptionEn: draft.descriptionEn.trim() || null,
      descriptionKh: draft.descriptionKh.trim() || null,
      iconUrl: draft.iconUrl.trim() || null,
      sortOrder: Number(draft.sortOrder),
      isActive: draft.isActive,
    }
    const options = { onSuccess: () => onOpenChange(false), onError }
    if (questiontype) update.mutate({ id: questiontype.id, data }, options)
    else create.mutate(data, options)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={questiontype ? "Edit question type" : "Add question type"}
      description="A question type decides how a question looks and how it is marked."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={create.isPending || update.isPending}
      submitLabel={questiontype ? "Save changes" : "Add question type"}
      error={serverError}
    >
      <Field
        label="Code"
        required
        hint={
          questiontype
            ? "The code can't change, because questions refer to it."
            : "Short and unique. You can't change it later."
        }
        error={errors.code}
      >
        <Input
          placeholder="MCQ"
          value={draft.code}
          onChange={(e) => set({ code: e.target.value })}
          disabled={!!questiontype}
          className="uppercase"
        />
      </Field>

      <FieldGroup>
        <Field label="English name" required error={errors.nameEn}>
          <Input
            placeholder="Multiple choice"
            value={draft.nameEn}
            onChange={(e) => set({ nameEn: e.target.value })}
          />
        </Field>
        <Field label="Khmer name" required error={errors.nameKh}>
          <Input
            placeholder="ជ្រើសរើសចម្លើយត្រូវ"
            value={draft.nameKh}
            onChange={(e) => set({ nameKh: e.target.value })}
          />
        </Field>
        <Field label="English description" error={errors.descriptionEn}>
          <Input
            value={draft.descriptionEn}
            onChange={(e) => set({ descriptionEn: e.target.value })}
          />
        </Field>
        <Field label="Khmer description" error={errors.descriptionKh}>
          <Input
            value={draft.descriptionKh}
            onChange={(e) => set({ descriptionKh: e.target.value })}
          />
        </Field>
        <Field label="Icon link" error={errors.iconUrl}>
          <Input
            placeholder="https://"
            value={draft.iconUrl}
            onChange={(e) => set({ iconUrl: e.target.value })}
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
        hint="New questions can't use an inactive type."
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
