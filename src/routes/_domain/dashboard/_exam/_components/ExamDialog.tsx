import { useMemo } from "react"
import { Field, FieldGroup } from "@/components/ui/field"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog, SearchableSelect } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { isSuperRole } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import { useSaveExamMutation } from "../_hooks/useExams"
import {
  EXAM_MINUTES_MAX,
  EXAM_MINUTES_MIN,
  EXAM_QUESTIONS_MAX,
  EXAM_QUESTIONS_MIN,
  EXAM_TITLE_MAX,
  toExamDraft,
  toExamPayload,
  validateExamDraft,
} from "../_lib/examDraft"
import {
  EXAM_STATUSES,
  EXAM_STATUS_LABEL,
  type ExamItem,
  type ExamStatus,
} from "../_types/exam.types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  exam: ExamItem | null
}

const STATUS_OPTIONS = EXAM_STATUSES.map((s) => ({
  value: s,
  label: EXAM_STATUS_LABEL[s],
}))

export function ExamDialog({ open, onOpenChange, exam }: Props) {
  const user = useAuthStore((s) => s.user)
  const isAdmin = isSuperRole(user)
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, exam, toExamDraft(exam), validateExamDraft)
  const save = useSaveExamMutation()
  const frozen = !!exam?.questions_frozen

  const { data: cats } = useCategoriesQuery(1, 100, "", false, open)
  const { data: grades } = useGradesQuery(1, 100, "", open)
  const categoryOptions = useMemo(
    () =>
      (cats?.data ?? []).map((c) => ({
        value: c.id,
        label: c.name_en,
        description: c.name_kh,
      })),
    [cats]
  )
  const gradeOptions = useMemo(
    () =>
      (grades?.data ?? []).map((g) => ({
        value: g.id,
        label: g.name_en,
        description: g.name_kh,
      })),
    [grades]
  )

  const handleSubmit = () => {
    if (!check()) return
    save.mutate(
      { id: exam?.id, data: toExamPayload(draft, isAdmin) },
      { onSuccess: () => onOpenChange(false), onError }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={exam ? "Edit exam" : "New exam"}
      description="Students register in the mobile app; questions are drawn from the category when the exam starts."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={save.isPending}
      submitLabel={exam ? "Save changes" : "Create exam"}
      error={serverError}
    >
      <Field label="Title" required error={errors.title}>
        <Input
          maxLength={EXAM_TITLE_MAX}
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </Field>

      <Field label="Description" error={errors.description}>
        <Textarea
          rows={2}
          value={draft.description}
          onChange={(e) => set({ description: e.target.value })}
        />
      </Field>

      <FieldGroup>
        <Field
          label="Category (question pool)"
          hint={frozen ? "Locked: questions already drawn." : undefined}
          error={errors.categoryId}
        >
          <SearchableSelect
            options={categoryOptions}
            value={draft.categoryId}
            onChange={(categoryId) => set({ categoryId })}
            placeholder="Any category"
            disabled={frozen}
          />
        </Field>
        <Field
          label="Grade"
          hint="Students only see exams for their own grade."
          error={errors.gradeId}
        >
          <SearchableSelect
            options={gradeOptions}
            value={draft.gradeId}
            onChange={(gradeId) => set({ gradeId })}
            placeholder="Select grade"
          />
        </Field>
      </FieldGroup>

      {isAdmin ? (
        <Field label="School" error={errors.schoolId}>
          <SchoolSelect
            value={draft.schoolId}
            onChange={(schoolId) => set({ schoolId })}
            selectedLabel={exam?.school?.name_en}
            placeholder="All schools (public exam)"
          />
        </Field>
      ) : (
        <p className="text-sm text-muted-foreground">
          This exam belongs to your school.
        </p>
      )}

      <FieldGroup>
        <Field label="Start time" required error={errors.startTime}>
          <Input
            type="datetime-local"
            value={draft.startTime}
            onChange={(e) => set({ startTime: e.target.value })}
          />
        </Field>
        <Field
          label="Registration deadline"
          error={errors.registrationDeadline}
        >
          <Input
            type="datetime-local"
            value={draft.registrationDeadline}
            onChange={(e) => set({ registrationDeadline: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <FieldGroup columns={3}>
        <Field
          label="Time limit (min)"
          required
          error={errors.timeLimitMinutes}
        >
          <Input
            type="number"
            min={EXAM_MINUTES_MIN}
            max={EXAM_MINUTES_MAX}
            inputMode="numeric"
            value={draft.timeLimitMinutes}
            onChange={(e) => set({ timeLimitMinutes: e.target.value })}
          />
        </Field>
        <Field
          label="Questions"
          required
          hint={frozen ? "Locked: questions already drawn." : undefined}
          error={errors.questionsCount}
        >
          <Input
            type="number"
            min={EXAM_QUESTIONS_MIN}
            max={EXAM_QUESTIONS_MAX}
            inputMode="numeric"
            value={draft.questionsCount}
            onChange={(e) => set({ questionsCount: e.target.value })}
            disabled={frozen}
          />
        </Field>
        <Field label="Max participants" error={errors.maxParticipants}>
          <Input
            type="number"
            min={1}
            inputMode="numeric"
            placeholder="Unlimited"
            value={draft.maxParticipants}
            onChange={(e) => set({ maxParticipants: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <FieldGroup>
        <Field label="Status" error={errors.status}>
          <SearchableSelect
            options={STATUS_OPTIONS}
            value={draft.status}
            onChange={(v) => set({ status: (v || "UPCOMING") as ExamStatus })}
            clearable={false}
          />
        </Field>
        <Field label="Prize" error={errors.prizeDescription}>
          <Input
            placeholder="e.g. Certificates for the top 10"
            value={draft.prizeDescription}
            onChange={(e) => set({ prizeDescription: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <ImageUpload
        label="Thumbnail"
        description="Shown in the mobile exam list."
        value={draft.thumbnailUrl}
        onChange={(url) => set({ thumbnailUrl: url || "" })}
        disabled={save.isPending}
        maxSizeMB={5}
        compression={{
          maxWidth: 1200,
          maxHeight: 675,
          quality: 0.85,
          format: "image/webp",
        }}
      />

      <Field
        label="Require identity verification"
        hint="Players confirm who they are before they can answer."
        orientation="horizontal"
      >
        <Switch
          checked={draft.requiresIdentityVerification}
          onCheckedChange={(requiresIdentityVerification) =>
            set({ requiresIdentityVerification })
          }
        />
      </Field>
    </FormDialog>
  )
}
