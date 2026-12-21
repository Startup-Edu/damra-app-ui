import { ArrowRight, Check } from "lucide-react"

import { RichText } from "@/components/ui/rich-text"
import { cn } from "@/lib/utils"
import { toAnswers, type AnswerItem } from "../_lib/answers"
import { letter } from "../_lib/labels"
import type { QuestionItem } from "../_types/question.types"

function ItemText({ item }: { item: AnswerItem | undefined }) {
  if (!item) return "(removed)"
  return (
    <span className="block min-w-0 flex-1">
      <RichText inline text={item.en} />
      {item.kh !== item.en && (
        <span className="block text-muted-foreground">
          <RichText inline text={item.kh} />
        </span>
      )}
    </span>
  )
}

/** White rows: the key sits on a soft block (QuestionDetailDialog). */
const ROW = "flex items-start gap-3 rounded-md bg-card px-3 py-2 text-sm"
const MARKER = "w-4 shrink-0 text-center font-medium text-muted-foreground"

/** A question's answers with the correct ones marked. */
export function AnswerKey({ question }: { question: QuestionItem }) {
  const a = toAnswers(question)

  switch (question.question_type) {
    case "MCQ":
    case "MULTI_SELECT":
      return (
        <ul className="space-y-1">
          {a.options.map((option, i) => {
            const isCorrect = a.correctIds.includes(option.id)
            return (
              <li
                key={option.id}
                className={cn(ROW, isCorrect && "bg-success-soft")}
              >
                <span className={MARKER}>{letter(i)}</span>
                <ItemText item={option} />
                {isCorrect && (
                  <span className="flex shrink-0 items-center gap-1 font-medium text-success">
                    <Check aria-hidden className="size-4" /> Correct
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )
    case "TRUE_FALSE":
      return <p className={ROW}>{a.isTrue ? "True" : "False"}</p>
    case "FILL_BLANK":
      return (
        <ol className="space-y-1">
          {a.blanks.map((blank, i) => (
            <li key={blank.id} className={ROW}>
              <span className={MARKER}>{i + 1}</span>
              <span className="min-w-0 flex-1">
                {blank.accepted.split("\n").join(" or ")}
                {blank.isCaseSensitive && (
                  <span className="block text-muted-foreground">
                    Capital letters must match
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      )
    case "MATCHING": {
      const extra = a.right.filter(
        (r) => !Object.values(a.matches).includes(r.id)
      )
      return (
        <ul className="space-y-1">
          {a.left.map((l) => (
            <li key={l.id} className={ROW}>
              <ItemText item={l} />
              <ArrowRight
                aria-label="matches"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <ItemText item={a.right.find((r) => r.id === a.matches[l.id])} />
            </li>
          ))}
          {extra.map((r) => (
            <li key={r.id} className={ROW}>
              <span className="flex-1 text-muted-foreground">
                Extra right item
              </span>
              <span className="size-4 shrink-0" />
              <ItemText item={r} />
            </li>
          ))}
        </ul>
      )
    }
    case "ORDER":
      return (
        <ol className="space-y-1">
          {a.order.map((item, i) => (
            <li key={item.id} className={ROW}>
              <span className={MARKER}>{i + 1}</span>
              <ItemText item={item} />
            </li>
          ))}
        </ol>
      )
  }
}
