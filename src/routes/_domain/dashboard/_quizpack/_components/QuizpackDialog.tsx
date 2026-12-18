import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { FormDialog, SearchableSelect } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { numberError } from "@/lib/validation"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import {
  useCreateQuizPackageMutation,
  useUpdateQuizPackageMutation,
} from "../_hooks/useQuizpack"
import type { QuizPackageItem } from "../_types/quizpack.types"

interface QuizpackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quizpack: QuizPackageItem | null
}

const toDraft = (p: QuizPackageItem | null) => ({
  title: p?.title ?? "",
  description: p?.description ?? "",
  categoryId: p?.category_id ?? "",
  schoolId: p?.school_id ?? "",
  isFree: p?.is_free ?? true,
  priceCoins: p && !p.is_free ? String(p.price_coins) : "",
  questionsPerSession: String(p?.questions_per_session ?? ""),
  isActive: p?.is_active ?? true,
})

const validate = (draft: ReturnType<typeof toDraft>) => ({
  title: draft.title.trim() ? undefined : "Enter a title.",
  priceCoins: draft.isFree ? undefined : numberError(draft.priceCoins, 1),
  questionsPerSession: draft.questionsPerSession
    ? numberError(draft.questionsPerSession, 1, 50)
    : undefined,
})

export function QuizpackDialog({
  open,
  onOpenChange,
  quizpack,
}: QuizpackDialogProps) {
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, quizpack, toDraft(quizpack), validate)
  const create = useCreateQuizPackageMutation()
  const update = useUpdateQuizPackageMutation()
  const categories = useCategoriesQuery(1, 100, "", true)

  const handleSubmit = () => {
    if (!check()) return
    const data = {
      title: draft.title.trim(),
      description: draft.description.trim() || null,
      categoryId: draft.categoryId || null,
      schoolId: draft.schoolId || null,
      isFree: draft.isFree,
      priceCoins: draft.isFree ? 0 : Number(draft.priceCoins),
      questionsPerSession: draft.questionsPerSession
        ? Number(draft.questionsPerSession)
        : null,
      isActive: draft.isActive,
    }
    const options = { onSuccess: () => onOpenChange(false), onError }
    if (quizpack) update.mutate({ id: quizpack.id, data }, options)
    else create.mutate(data, options)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={quizpack ? "Edit quiz package" : "Add quiz package"}
      description="A set of practice questions that students open for free or with coins."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={create.isPending || update.isPending}
      submitLabel={quizpack ? "Save changes" : "Add quiz package"}
      error={serverError}
    >
      <Field label="Title" required error={errors.title}>
        <Input
          placeholder="Grade 7 maths practice 1"
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </Field>
      <Field label="Description" error={errors.description}>
        <Input
          value={draft.description}
          onChange={(e) => set({ description: e.target.value })}
        />
      </Field>

      <FieldGroup>
        <Field label="Category" error={errors.categoryId}>
          <SearchableSelect
            options={(categories.data?.data ?? []).map((c) => ({
              value: c.id,
              label: c.name_en,
              description: c.name_kh || undefined,
            }))}
            value={draft.categoryId}
            onChange={(categoryId) => set({ categoryId })}
            sortable="asc"
            selectedLabel={quizpack?.category?.name_en}
            placeholder="None (general)"
            searchPlaceholder="Search categories"
            isLoading={categories.isLoading}
          />
        </Field>
        <Field
          label="School"
          hint="Leave empty to offer it to every student."
          error={errors.schoolId}
        >
          <SchoolSelect
            value={draft.schoolId}
            onChange={(schoolId) => set({ schoolId })}
            selectedLabel={quizpack?.school?.name_en}
            placeholder="All schools"
          />
        </Field>
      </FieldGroup>

      <Field
        label="Free"
        hint="Turn off to charge coins."
        orientation="horizontal"
      >
        <Switch
          checked={draft.isFree}
          onCheckedChange={(isFree) => set({ isFree, priceCoins: "" })}
        />
      </Field>

      <FieldGroup>
        {!draft.isFree && (
          <Field label="Price in coins" required error={errors.priceCoins}>
            <Input
              type="number"
              min={1}
              placeholder="50"
              value={draft.priceCoins}
              onChange={(e) => set({ priceCoins: e.target.value })}
            />
          </Field>
        )}
        <Field
          label="Questions per session"
          hint="Up to 50. Leave empty for 10."
          error={errors.questionsPerSession}
        >
          <Input
            type="number"
            min={1}
            max={50}
            placeholder="10"
            value={draft.questionsPerSession}
            onChange={(e) => set({ questionsPerSession: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <Field
        label="Active"
        hint="Inactive packages are hidden from students."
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
