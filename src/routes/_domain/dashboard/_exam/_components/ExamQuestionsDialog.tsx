import { useState } from "react"

import { FormDialog } from "@/components/ui/shared"
import { useOnChange } from "@/hooks/use-on-change"
import {
  QuestionPicker,
  type PickedQuestion,
} from "../../_question/components/QuestionPicker"
import { EXAM_QUESTIONS_MAX } from "../_lib/examDraft"

/** Choose an exam's questions and their order. The exam form saves them. */
export function ExamQuestionsDialog({
  open,
  onOpenChange,
  questions,
  categoryId,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  questions: PickedQuestion[]
  categoryId: string
  onSave: (questions: PickedQuestion[]) => void
}) {
  const [selected, setSelected] = useState(questions)
  useOnChange([open], () => setSelected(questions))
  const tooMany = selected.length > EXAM_QUESTIONS_MAX

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Choose questions"
      description="Students get them in this order. Choose none to use random questions."
      onSubmit={() => {
        onSave(selected)
        onOpenChange(false)
      }}
      isDirty={
        selected.length !== questions.length ||
        selected.some((q, i) => q.id !== questions[i].id)
      }
      submitLabel="Use these questions"
      submitDisabled={tooMany}
      error={
        tooMany ? `Choose ${EXAM_QUESTIONS_MAX} questions or fewer.` : undefined
      }
    >
      <QuestionPicker
        selected={selected}
        onChange={setSelected}
        initialCategoryId={categoryId}
        ordered
      />
    </FormDialog>
  )
}
