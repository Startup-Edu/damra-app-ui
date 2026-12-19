import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  FormDialog,
  ImageUpload,
  SearchableSelect,
} from "@/components/ui/shared"
import { Switch } from "@/components/ui/switch"
import { useFormDraft } from "@/hooks/use-form-draft"
import { numberError } from "@/lib/validation"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { useGradeCategoriesQuery } from "../../_grade/_hooks/useGradeCategory"
import {
  useCreateQuestionMutation,
  useUpdateQuestionMutation,
} from "../_hooks/useQuestion"
import {
  answersError,
  fromAnswers,
  isBlankText,
  toAnswers,
} from "../_lib/answers"
import { DIFFICULTIES, QUESTION_TYPES } from "../_lib/labels"
import type {
  DifficultyEnum,
  QuestionItem,
  QuestionTypeEnum,
} from "../_types/question.types"
import { AnswerFields } from "./answers/AnswerFields"

/** Twice the default, so labels in diagrams stay sharp. */
const PICTURE = {
  maxWidth: 1200,
  maxHeight: 1200,
  quality: 0.82,
  format: "image/webp",
} as const

const toDraft = (q: QuestionItem | null) => ({
  gradeId: q?.grade_id ?? "",
  categoryId: q?.category_id ?? "",
  questionType: q?.question_type ?? ("MCQ" as QuestionTypeEnum),
  difficulty: q?.difficulty_level ?? ("MEDIUM" as DifficultyEnum),
  xpValue: String(q?.xp_value ?? 10),
  timeLimitSeconds: String(q?.time_limit_seconds ?? ""),
  questionTextEn: q?.question_text_en ?? "",
  questionTextKh: q?.question_text_kh ?? "",
  imageUrl: q?.image_url ?? "",
  answers: toAnswers(q),
  explanationEn: q?.explanation_en ?? "",
  explanationKh: q?.explanation_kh ?? "",
  isActive: q?.is_active ?? true,
})

const validate = (draft: ReturnType<typeof toDraft>) => ({
  gradeId: draft.gradeId ? undefined : "Choose a grade.",
  categoryId: draft.categoryId ? undefined : "Choose a category.",
  xpValue: numberError(draft.xpValue, 0),
  timeLimitSeconds: draft.timeLimitSeconds.trim()
    ? numberError(draft.timeLimitSeconds, 1)
    : undefined,
  questionTextEn: isBlankText(draft.questionTextEn)
    ? "Write the question in English."
    : undefined,
  questionTextKh: isBlankText(draft.questionTextKh)
    ? "Write the question in Khmer."
    : undefined,
  answers: answersError(draft.questionType, draft.answers),
})

const orNull = (text: string) => (isBlankText(text) ? null : text.trim())

interface QuestionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  question: QuestionItem | null
}

export function QuestionDialog({
  open,
  onOpenChange,
  question,
}: QuestionDialogProps) {
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, question, toDraft(question), validate)
  const { gradeId } = draft
  const create = useCreateQuestionMutation()
  const update = useUpdateQuestionMutation()

  const grades = useGradesQuery(1, 100, "", open)
  const allCategories = useCategoriesQuery(1, 100, "", true, open)
  const gradeCategories = useGradeCategoriesQuery(gradeId, open && !!gradeId)
  const ofGrade = (gradeId && gradeCategories.data?.data) || []
  const categories = ofGrade.length ? ofGrade : (allCategories.data?.data ?? [])

  const handleSubmit = () => {
    if (!check()) return
    const data = {
      gradeId,
      categoryId: draft.categoryId,
      questionType: draft.questionType,
      difficulty: draft.difficulty,
      questionTextEn: draft.questionTextEn.trim(),
      questionTextKh: draft.questionTextKh.trim(),
      explanationEn: orNull(draft.explanationEn),
      explanationKh: orNull(draft.explanationKh),
      imageUrl: draft.imageUrl || null,
      xpValue: Number(draft.xpValue),
      timeLimitSeconds: draft.timeLimitSeconds.trim()
        ? Number(draft.timeLimitSeconds)
        : null,
      ...fromAnswers(draft.questionType, draft.answers),
    }
    const options = { onSuccess: () => onOpenChange(false), onError }
    if (question)
      update.mutate(
        { id: question.id, data: { ...data, isActive: draft.isActive } },
        options
      )
    else create.mutate(data, options)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={question ? "Edit question" : "Add question"}
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={create.isPending || update.isPending}
      submitLabel={question ? "Save changes" : "Add question"}
      error={serverError}
    >
      <FieldGroup columns={3} className="grid-cols-2">
        <Field label="Grade" required error={errors.gradeId}>
          <SearchableSelect
            options={(grades.data?.data ?? []).map((g) => ({
              value: g.id,
              label: g.name_en,
              description: g.name_kh,
            }))}
            value={gradeId}
            onChange={(id) => set({ gradeId: id, categoryId: "" })}
            selectedLabel={question?.grade?.name_en}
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
            value={draft.categoryId}
            onChange={(categoryId) => set({ categoryId })}
            disabled={!gradeId || gradeCategories.isLoading}
            sortable="asc"
            selectedLabel={question?.category?.name_en}
            placeholder={gradeId ? "Choose a category" : "Choose a grade first"}
            searchPlaceholder="Search categories"
          />
        </Field>
        <Field label="Type" required>
          <Select
            value={draft.questionType}
            onValueChange={(type) =>
              set({
                questionType: type as QuestionTypeEnum,
                answers: draft.answers,
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(QUESTION_TYPES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Difficulty" required>
          <Select
            value={draft.difficulty}
            onValueChange={(difficulty) =>
              set({ difficulty: difficulty as DifficultyEnum })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(DIFFICULTIES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="XP" required error={errors.xpValue}>
          <Input
            type="number"
            min={0}
            value={draft.xpValue}
            onChange={(e) => set({ xpValue: e.target.value })}
          />
        </Field>
        <Field label="Time limit (seconds)" error={errors.timeLimitSeconds}>
          <Input
            type="number"
            min={1}
            placeholder="No limit"
            value={draft.timeLimitSeconds}
            onChange={(e) => set({ timeLimitSeconds: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <FieldGroup>
        <Field
          label="Question in English"
          required
          error={errors.questionTextEn}
        >
          <RichTextEditor
            value={draft.questionTextEn}
            onChange={(questionTextEn) => set({ questionTextEn })}
          />
        </Field>
        <Field label="Question in Khmer" required error={errors.questionTextKh}>
          <RichTextEditor
            value={draft.questionTextKh}
            onChange={(questionTextKh) => set({ questionTextKh })}
          />
        </Field>
      </FieldGroup>

      <ImageUpload
        label="Picture"
        description="Optional. Shown under the question."
        value={draft.imageUrl}
        onChange={(url) => set({ imageUrl: url ?? "" })}
        compression={PICTURE}
      />

      <AnswerFields
        type={draft.questionType}
        error={errors.answers}
        answers={draft.answers}
        onChange={(answers) => set({ answers })}
      />

      <FieldGroup>
        <Field
          label="Explanation in English"
          hint="Optional. Shown after the student answers."
        >
          <RichTextEditor
            value={draft.explanationEn}
            onChange={(explanationEn) => set({ explanationEn })}
          />
        </Field>
        <Field label="Explanation in Khmer">
          <RichTextEditor
            value={draft.explanationKh}
            onChange={(explanationKh) => set({ explanationKh })}
          />
        </Field>
      </FieldGroup>

      {question && (
        <Field
          label="Active"
          hint="Turn off to stop using the question."
          orientation="horizontal"
        >
          <Switch
            checked={draft.isActive}
            onCheckedChange={(isActive) => set({ isActive })}
          />
        </Field>
      )}
    </FormDialog>
  )
}
