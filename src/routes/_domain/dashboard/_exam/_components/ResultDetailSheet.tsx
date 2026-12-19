import { CheckCircle2, CircleDashed, XCircle } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { RichText } from "@/components/ui/rich-text"
import {
  DescriptionItem,
  DescriptionList,
  StatCard,
  StatGrid,
} from "@/components/ui/shared"
import { Skeleton } from "@/components/ui/skeleton"
import { useLastValue } from "@/hooks/use-on-change"
import { formatDateTime, formatDuration } from "@/lib/datetime"
import { cn } from "@/lib/utils"
import { useExamResultDetailQuery } from "../_hooks/useExams"
import { describeAnswer } from "../_lib/answerText"

interface Props {
  examId: string
  registrationId: string | null
  onClose: () => void
}

const VERDICTS = {
  correct: { label: "Correct", icon: CheckCircle2, className: "text-success" },
  incorrect: {
    label: "Incorrect",
    icon: XCircle,
    className: "text-destructive",
  },
  skipped: {
    label: "Not answered",
    icon: CircleDashed,
    className: "text-muted-foreground",
  },
}

/** One attempt, question by question, with the correct answer beside the given one. */
export function ResultDetailSheet({ examId, registrationId, onClose }: Props) {
  const open = !!registrationId
  const { data, isLoading, isError } = useExamResultDetailQuery(
    examId,
    useLastValue(registrationId),
    open
  )
  const r = data?.data

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{r?.user.name ?? "Attempt"}</SheetTitle>
          <SheetDescription>
            {r
              ? [r.user.email, r.school_name].filter(Boolean).join(" · ")
              : "Answers and score of one player"}
          </SheetDescription>
        </SheetHeader>

        <SheetBody>
          {isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          )}
          {isError && (
            <Alert variant="destructive">Couldn't load this attempt.</Alert>
          )}

          {r && (
            <div className="space-y-6">
              <StatGrid>
                <StatCard
                  variant="soft"
                  label="Score"
                  value={`${r.score ?? "—"} / ${r.total_questions}`}
                />
                <StatCard variant="soft" label="Rank" value={r.rank ?? "—"} />
                <StatCard
                  variant="soft"
                  label="Time"
                  value={formatDuration(r.time_taken_ms)}
                />
              </StatGrid>
              <p className="text-muted-foreground">
                Finished {formatDateTime(r.finished_at)}
              </p>

              <ol className="space-y-6">
                {r.questions.map((q) => {
                  const verdict =
                    VERDICTS[
                      !q.answered
                        ? "skipped"
                        : q.is_correct
                          ? "correct"
                          : "incorrect"
                    ]
                  return (
                    <li key={q.question_id} className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium">
                            {q.index}.{" "}
                            <RichText
                              inline
                              text={q.question_text_en ?? "Question removed"}
                            />
                          </p>
                          {q.question_text_kh && (
                            <p className="text-muted-foreground">
                              <RichText inline text={q.question_text_kh} />
                            </p>
                          )}
                        </div>
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1 text-xs leading-[22px] font-medium",
                            verdict.className
                          )}
                        >
                          <verdict.icon aria-hidden className="size-4" />
                          {verdict.label}
                        </span>
                      </div>
                      <DescriptionList className="gap-y-2">
                        <DescriptionItem label="Their answer">
                          {q.answered ? (
                            q.answer ? (
                              <RichText
                                inline
                                text={describeAnswer(
                                  q.question_type,
                                  q.content,
                                  q.answer,
                                  "answer"
                                )}
                              />
                            ) : (
                              "Not recorded"
                            )
                          ) : null}
                        </DescriptionItem>
                        <DescriptionItem label="Correct answer">
                          <RichText
                            inline
                            text={describeAnswer(
                              q.question_type,
                              q.content,
                              q.correct_answer,
                              "correct"
                            )}
                          />
                        </DescriptionItem>
                      </DescriptionList>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
