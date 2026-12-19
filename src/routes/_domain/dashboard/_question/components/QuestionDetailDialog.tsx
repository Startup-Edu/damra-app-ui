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
          <DialogTitle>Question</DialogTitle>
        </DialogHeader>
        {q && (
          <DialogBody>
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <RichText text={q.question_text_en} />
                <RichText text={q.question_text_kh} />
              </div>
              {q.image_url && (
                <img
                  src={q.image_url}
                  alt=""
                  className="max-h-72 rounded-md object-contain"
                />
              )}

              <section className="space-y-2">
                <h3 className="text-sm font-semibold">Answers</h3>
                <AnswerKey question={q} />
              </section>

              {(q.explanation_en || q.explanation_kh) && (
                <section className="space-y-2">
                  <h3 className="text-sm font-semibold">Explanation</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <RichText text={q.explanation_en} />
                    <RichText text={q.explanation_kh} />
                  </div>
                </section>
              )}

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
                <DescriptionItem label="Status">
                  <ActiveBadge active={q.is_active} />
                </DescriptionItem>
              </DescriptionList>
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
