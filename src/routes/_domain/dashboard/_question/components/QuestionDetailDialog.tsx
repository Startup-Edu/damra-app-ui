import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { RichText } from "@/components/ui/rich-text"
import {
  ActiveBadge,
  DescriptionItem,
  DescriptionList,
} from "@/components/ui/shared"
import { DIFFICULTIES, QUESTION_TYPES } from "../_lib/labels"
import type { QuestionItem } from "../_types/question.types"
import { AnswerKey } from "./AnswerKey"

/** A soft block, so each part of the question stands apart from the next. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg bg-muted p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}

/** One text in both languages; a missing one shows a dash. */
function BothLanguages({ en, kh }: { en: string | null; kh: string | null }) {
  return (
    <DescriptionList>
      <DescriptionItem label="English">
        {en && <RichText text={en} />}
      </DescriptionItem>
      <DescriptionItem label="Khmer">
        {kh && <RichText text={kh} />}
      </DescriptionItem>
    </DescriptionList>
  )
}

/** Read-only view of one question, with its answers. */
export function QuestionDetailDialog({
  question: q,
  open,
  onOpenChange,
}: {
  question: QuestionItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>
            <span className="flex flex-wrap items-center gap-2">
              Question details
              {q && <ActiveBadge active={q.is_active} />}
            </span>
          </DialogTitle>
        </DialogHeader>
        {q && (
          <DialogBody>
            <div className="space-y-3">
              <Section title="Question">
                <BothLanguages
                  en={q.question_text_en}
                  kh={q.question_text_kh}
                />
                {q.image_url && (
                  <img
                    src={q.image_url}
                    alt=""
                    className="max-h-72 rounded-md object-contain"
                  />
                )}
              </Section>

              <Section title="Answers">
                <AnswerKey question={q} />
              </Section>

              {(q.explanation_en || q.explanation_kh) && (
                <Section title="Explanation">
                  <BothLanguages en={q.explanation_en} kh={q.explanation_kh} />
                </Section>
              )}

              <Section title="Details">
                <DescriptionList columns={3}>
                  <DescriptionItem label="Type">
                    {QUESTION_TYPES[q.question_type]}
                  </DescriptionItem>
                  <DescriptionItem label="Grade">
                    {q.grade?.name_en}
                  </DescriptionItem>
                  <DescriptionItem label="Category">
                    {q.category?.name_en}
                  </DescriptionItem>
                  <DescriptionItem label="Difficulty">
                    {DIFFICULTIES[q.difficulty_level]}
                  </DescriptionItem>
                  <DescriptionItem label="XP">{q.xp_value}</DescriptionItem>
                  <DescriptionItem label="Time limit">
                    {q.time_limit_seconds
                      ? `${q.time_limit_seconds} seconds`
                      : "No limit"}
                  </DescriptionItem>
                </DescriptionList>
              </Section>
            </div>
          </DialogBody>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>
            Close
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
