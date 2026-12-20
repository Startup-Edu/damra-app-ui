import { useMemo, useState } from "react"

import { EmptyState, FormDialog } from "@/components/ui/shared"
import { useOnChange } from "@/hooks/use-on-change"
import {
  QuestionPicker,
  QuestionRowSkeletons,
  type PickedQuestion,
} from "../../_question/components/QuestionPicker"
import type { QuestionItem } from "../../_question/_types/question.types"
import {
  useQuizPackageQuery,
  useSyncQuizPackageQuestionsMutation,
} from "../_hooks/useQuizpack"
import type { QuizPackageItem } from "../_types/quizpack.types"

interface QuizPackageQuestionsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quizpack: QuizPackageItem
}

/** The package's questions, whichever way the API sent them. */
function attachedQuestions(pkg: QuizPackageItem | undefined): QuestionItem[] {
  const attached =
    pkg?.questions ??
    (pkg?.package_questions ?? []).map((pq) => pq.question).filter(Boolean)
  return [...new Map(attached.map((q) => [q.id, q])).values()]
}

export function QuizPackageQuestionsDialog({
  open,
  onOpenChange,
  quizpack,
}: QuizPackageQuestionsDialogProps) {
  const [selected, setSelected] = useState<PickedQuestion[]>([])
  const [serverError, setServerError] = useState("")

  const packageQuery = useQuizPackageQuery(quizpack.id, open)
  const pkg = packageQuery.data?.data
  const attached = useMemo(() => attachedQuestions(pkg), [pkg])
  const sync = useSyncQuizPackageQuestionsMutation()

  useOnChange([open], () => setServerError(""))
  useOnChange([open, attached], () => setSelected(attached))

  const isSelected = (q: QuestionItem) => selected.some((s) => s.id === q.id)

  const handleSubmit = () => {
    setServerError("")
    sync.mutate(
      { id: quizpack.id, data: { questionIds: selected.map((q) => q.id) } },
      {
        onSuccess: () => onOpenChange(false),
        onError: (error) => setServerError(error.message),
      }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={`Questions in ${quizpack.title}`}
      description="Students get them in a random order."
      onSubmit={handleSubmit}
      isDirty={
        !!pkg &&
        (selected.length !== attached.length || !attached.every(isSelected))
      }
      isPending={sync.isPending}
      submitLabel="Save questions"
      // Saving replaces the whole list, so never save before it has loaded.
      submitDisabled={!pkg}
      error={serverError}
    >
      {!pkg && packageQuery.isError ? (
        <EmptyState variant="error" onAction={() => packageQuery.refetch()} />
      ) : !pkg ? (
        <QuestionRowSkeletons />
      ) : (
        <QuestionPicker selected={selected} onChange={setSelected} />
      )}
    </FormDialog>
  )
}
