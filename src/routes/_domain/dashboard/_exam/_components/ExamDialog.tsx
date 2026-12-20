import { useMemo, useState } from "react"
import { ListChecks } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup } from "@/components/ui/field"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  EmptyState,
  FormDialog,
  SearchableSelect,
} from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { isSuperRole } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import { useExamQuery, useSaveExamMutation } from "../_hooks/useExams"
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
import { ExamQuestionsDialog } from "./ExamQuestionsDialog"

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
  // The exam list leaves out the questions, so load the whole exam.
  const detailQuery = useExamQuery(exam?.id ?? "", open && !!exam)
  const detail = detailQuery.data?.data ?? null
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(
      open,
      // Not the object: new registrations must not wipe what is being typed.
      detail && `${detail.id} ${detail.updated_at}`,
      toExamDraft(detail),
      validateExamDraft
    )
  const save = useSaveExamMutation()
  const [pickerOpen, setPickerOpen] = useState(false)
  const frozen = !!detail?.questions_frozen
  const chosen = draft.questions.length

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
      { id: exam?.id, data: toExamPayload(draft, isAdmin, frozen) },
      { onSuccess: () => onOpenChange(false), onError }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={exam ? "Edit exam" : "New exam"}
      description="Students join with the exam's code. It starts and ends by itself."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={save.isPending}
      submitLabel={exam ? "Save changes" : "Create exam"}
      submitDisabled={!!exam && !detail}
      error={serverError}
    >
      {exam && !detail ? (
        detailQuery.isError ? (
          <EmptyState variant="error" onAction={() => detailQuery.refetch()} />
        ) : (
          <div className="space-y-4">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        )
      ) : (
        <>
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
              label="Category"
              hint={
                frozen
                  ? "Locked: the exam has started."
                  : chosen
                    ? "The subject students see."
                    : "Random questions come from here."
              }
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
              hint="Verified students of this grade see the exam in their list."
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
              label="Number of questions"
              required
              hint={chosen ? "Set by the questions you chose." : undefined}
              error={errors.questionsCount}
            >
              <Input
                type="number"
                min={EXAM_QUESTIONS_MIN}
                max={EXAM_QUESTIONS_MAX}
                inputMode="numeric"
                value={chosen || draft.questionsCount}
                onChange={(e) => set({ questionsCount: e.target.value })}
                disabled={frozen || chosen > 0}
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

          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted p-3">
            <div className="min-w-48 flex-1 text-sm">
              <p className="font-medium">
                {chosen
                  ? `${chosen} ${chosen === 1 ? "question" : "questions"} chosen`
                  : "Random questions"}
              </p>
              <p className="text-muted-foreground">
                {frozen
                  ? "Locked: the exam has started."
                  : chosen
                    ? "Everyone gets the same questions in your order."
                    : "Drawn when the exam starts. Everyone gets the same ones."}
              </p>
              {errors.questions && (
                <p role="alert" className="text-destructive">
                  {errors.questions}
                </p>
              )}
            </div>
            {!frozen && (
              <>
                {chosen > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => set({ questions: [] })}
                  >
                    Use random questions
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPickerOpen(true)}
                >
                  <ListChecks />{" "}
                  {chosen ? "Change questions" : "Choose questions"}
                </Button>
              </>
            )}
          </div>

          <FieldGroup>
            <Field label="Status" error={errors.status}>
              <SearchableSelect
                options={STATUS_OPTIONS}
                value={draft.status}
                onChange={(v) =>
                  set({ status: (v || "UPCOMING") as ExamStatus })
                }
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
            description="Shown in the student app."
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
            hint="Students type their name and school before they can answer. With the code, they always give their name."
            orientation="horizontal"
          >
            <Switch
              checked={draft.requiresIdentityVerification}
              onCheckedChange={(requiresIdentityVerification) =>
                set({ requiresIdentityVerification })
              }
            />
          </Field>
        </>
      )}
      {/* Inside the form's dialog, so Escape closes only this one. */}
      <ExamQuestionsDialog
        open={open && pickerOpen}
        onOpenChange={setPickerOpen}
        questions={draft.questions}
        categoryId={draft.categoryId}
        onSave={(questions) => set({ questions })}
      />
    </FormDialog>
  )
}
