import { CircleAlert } from "lucide-react"

import { FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioRow } from "@/components/ui/radio-group"
import type { Answers } from "../../_lib/answers"
import type { QuestionTypeEnum } from "../../_types/question.types"
import { BlanksAnswer } from "./BlanksAnswer"
import { MatchingAnswer } from "./MatchingAnswer"
import { OptionsAnswer } from "./OptionsAnswer"
import { OrderAnswer } from "./OrderAnswer"

export interface AnswerProps {
  answers: Answers
  onChange: (change: Partial<Answers>) => void
  /** The form was sent with something missing: mark it. */
  invalid: boolean
}

const HELP: Record<QuestionTypeEnum, string> = {
  MCQ: "Mark the correct one. Students can pick one.",
  MULTI_SELECT: "Mark all the correct ones. Students must find every one.",
  TRUE_FALSE: "Which one is correct?",
  FILL_BLANK: "Students type the missing words or numbers.",
  MATCHING:
    "Students choose a right side for each left side. Extra right items make it harder.",
  ORDER: "Put them in the correct order. Students get them mixed up.",
}

export function AnswerFields({
  type,
  error,
  answers,
  onChange,
}: {
  type: QuestionTypeEnum
  error?: string
  answers: Answers
  onChange: (answers: Answers) => void
}) {
  const props: AnswerProps = {
    answers,
    onChange: (change) => onChange({ ...answers, ...change }),
    invalid: !!error,
  }
  return (
    <FieldSet legend="Answers" description={HELP[type]}>
      {error && (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-xs text-destructive"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
      {type === "MCQ" && <OptionsAnswer {...props} />}
      {type === "MULTI_SELECT" && <OptionsAnswer {...props} several />}
      {type === "TRUE_FALSE" && (
        <RadioGroup
          aria-label="Correct answer"
          value={String(answers.isTrue)}
          onValueChange={(value) =>
            props.onChange({ isTrue: value === "true" })
          }
          className="max-w-xs"
        >
          <RadioRow value="true">True</RadioRow>
          <RadioRow value="false">False</RadioRow>
        </RadioGroup>
      )}
      {type === "FILL_BLANK" && <BlanksAnswer {...props} />}
      {type === "MATCHING" && <MatchingAnswer {...props} />}
      {type === "ORDER" && <OrderAnswer {...props} />}
    </FieldSet>
  )
}
