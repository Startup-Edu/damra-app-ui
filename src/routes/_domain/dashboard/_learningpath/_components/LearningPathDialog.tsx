import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { FormDialog, SearchableSelect } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { useOnChange } from "@/hooks/use-on-change"
import { numberError } from "@/lib/validation"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { useGradeCategoriesQuery } from "../../_grade/_hooks/useGradeCategory"
import {
  useCreateLearningPathMutation,
  useLearningPathsQuery,
  useUpdateLearningPathMutation,
} from "../_hooks/useLearningPath"
import type { LearningPathItem } from "../_types/learningpath.types"

interface LearningPathDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  learningPath: LearningPathItem | null
}

const toDraft = (p: LearningPathItem | null) => ({
  titleEn: p?.title_en ?? "",
  titleKh: p?.title_kh ?? "",
  gradeId: p?.grade_id ?? "",
  categoryId: p?.category_id ?? "",
  sequenceOrder: String(
    p?.sequence_order ?? p?.sequenceOrder ?? p?.sequence ?? 1
  ),
  xpReward: String(p?.xp_reward ?? p?.xpReward ?? 100),
  passScorePercentage: String(
    p?.pass_score_percentage ?? p?.passScorePercentage ?? 70
  ),
  allowSkip: p?.allow_skip ?? p?.allowSkip ?? false,
  isActive: p?.is_active ?? true,
  isPublished: p?.is_published ?? p?.isPublished ?? false,
})

const validate = (draft: ReturnType<typeof toDraft>) => ({
  titleEn: draft.titleEn.trim() ? undefined : "Enter the English title.",
  titleKh: draft.titleKh.trim() ? undefined : "Enter the Khmer title.",
  gradeId: draft.gradeId ? undefined : "Choose a grade.",
  categoryId: draft.categoryId ? undefined : "Choose a category.",
  sequenceOrder: numberError(draft.sequenceOrder, 1),
  xpReward: numberError(draft.xpReward, 0),
  passScorePercentage: numberError(draft.passScorePercentage, 0, 100),
})

export function LearningPathDialog({
  open,
  onOpenChange,
  learningPath,
}: LearningPathDialogProps) {
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, learningPath, toDraft(learningPath), validate)
  const { gradeId, categoryId } = draft
  const create = useCreateLearningPathMutation()
  const update = useUpdateLearningPathMutation()

  const grades = useGradesQuery(1, 100, "", open)
  const allCategories = useCategoriesQuery(1, 100, "", true, open)
  const gradeCategories = useGradeCategoriesQuery(gradeId, open)
  const categories =
    (gradeId && gradeCategories.data?.data) || allCategories.data?.data || []

  // A new path goes after the ones this grade and category already have.
  const { data: existing } = useLearningPathsQuery(
    1,
    100,
    "",
    categoryId || undefined,
    gradeId || undefined,
    open && !!(categoryId && gradeId)
  )
  useOnChange([open, categoryId, gradeId, learningPath, existing], () => {
    if (!open || learningPath || !categoryId || !gradeId) return
    const orders = (existing?.data ?? []).map(
      (p) => p.sequence_order ?? p.sequenceOrder ?? p.sequence ?? 0
    )
    if (orders.length > 0)
      set({ sequenceOrder: String(Math.max(...orders) + 1) })
  })

  const handleSubmit = () => {
    if (!check()) return
    const sequence = Number(draft.sequenceOrder)
    const data = {
      titleEn: draft.titleEn.trim(),
      titleKh: draft.titleKh.trim(),
      sequenceOrder: sequence,
      sequence_order: sequence,
      sequence,
      gradeId,
      categoryId,
      isActive: draft.isActive,
      isPublished: draft.isPublished,
      is_published: draft.isPublished,
      xpReward: Number(draft.xpReward),
      passScorePercentage: Number(draft.passScorePercentage),
      allowSkip: draft.allowSkip,
    }
    const options = { onSuccess: () => onOpenChange(false), onError }
    if (learningPath) update.mutate({ id: learningPath.id, data }, options)
    else create.mutate(data, options)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={learningPath ? "Edit learning path" : "Add learning path"}
      description="A path leads the students of one grade through quiz packages, step by step."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={create.isPending || update.isPending}
      submitLabel={learningPath ? "Save changes" : "Add learning path"}
      error={serverError}
    >
      <Field label="English title" required error={errors.titleEn}>
        <Input
          placeholder="Unit 1: Introduction to algebra"
          value={draft.titleEn}
          onChange={(e) => set({ titleEn: e.target.value })}
        />
      </Field>
      <Field label="Khmer title" required error={errors.titleKh}>
        <Input
          placeholder="មេរៀនទី១៖ ពិជគណិតដំបូង"
          value={draft.titleKh}
          onChange={(e) => set({ titleKh: e.target.value })}
        />
      </Field>

      <FieldGroup>
        <Field label="Grade" required error={errors.gradeId}>
          <SearchableSelect
            options={(grades.data?.data ?? []).map((g) => ({
              value: g.id,
              label: g.name_en,
              description: g.name_kh,
            }))}
            value={gradeId}
            onChange={(id) => set({ gradeId: id, categoryId: "" })}
            selectedLabel={learningPath?.grade?.name_en}
            placeholder="Choose a grade"
            searchPlaceholder="Search grades"
            isLoading={grades.isLoading}
          />
        </Field>
        <Field label="Category" required error={errors.categoryId}>
          <SearchableSelect
            options={categories.map((c) => ({
              value: c.id,
              label: c.name_en,
              description: c.name_kh,
            }))}
            value={categoryId}
            onChange={(id) => set({ categoryId: id })}
            disabled={!gradeId || gradeCategories.isLoading}
            sortable="asc"
            selectedLabel={learningPath?.category?.name_en}
            placeholder={gradeId ? "Choose a category" : "Choose a grade first"}
            searchPlaceholder="Search categories"
          />
        </Field>
      </FieldGroup>

      <FieldGroup columns={3}>
        <Field label="Position" required error={errors.sequenceOrder}>
          <Input
            type="number"
            min={1}
            value={draft.sequenceOrder}
            onChange={(e) => set({ sequenceOrder: e.target.value })}
          />
        </Field>
        <Field label="XP reward" required error={errors.xpReward}>
          <Input
            type="number"
            min={0}
            value={draft.xpReward}
            onChange={(e) => set({ xpReward: e.target.value })}
          />
        </Field>
        <Field
          label="Pass score (%)"
          required
          error={errors.passScorePercentage}
        >
          <Input
            type="number"
            min={0}
            max={100}
            value={draft.passScorePercentage}
            onChange={(e) => set({ passScorePercentage: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <Field
        label="Can be skipped"
        hint="Students may go on without passing this path."
        orientation="horizontal"
      >
        <Switch
          checked={draft.allowSkip}
          onCheckedChange={(allowSkip) => set({ allowSkip })}
        />
      </Field>
      <Field
        label="Active"
        hint="Turn off to retire the path."
        orientation="horizontal"
      >
        <Switch
          checked={draft.isActive}
          onCheckedChange={(isActive) => set({ isActive })}
        />
      </Field>
      <Field
        label="Published"
        hint="Only published paths show in the student app."
        orientation="horizontal"
      >
        <Switch
          checked={draft.isPublished}
          onCheckedChange={(isPublished) => set({ isPublished })}
        />
      </Field>
    </FormDialog>
  )
}
