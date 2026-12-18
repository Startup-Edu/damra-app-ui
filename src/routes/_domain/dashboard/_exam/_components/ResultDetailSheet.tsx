import { CheckCircle2, CircleDashed, XCircle } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateTime, formatDuration } from "@/lib/datetime"
import { useExamResultDetailQuery } from "../_hooks/useExams"
import { describeAnswer } from "../_lib/answerText"

interface Props {
  examId: string
  registrationId: string | null
  onClose: () => void
}

/** One attempt, question by question, with the correct answer beside the given one. */
export function ResultDetailSheet({ examId, registrationId, onClose }: Props) {
  const { data, isLoading, isError } = useExamResultDetailQuery(
    examId,
    registrationId
  )
  const r = data?.data

  return (
    <Sheet open={!!registrationId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{r?.user.name ?? "Attempt"}</SheetTitle>
          <SheetDescription>
            {r ? (
              <>
                {r.user.email}
                {r.school_name ? ` · ${r.school_name}` : ""}
              </>
            ) : (
              "Loading…"
            )}
          </SheetDescription>
        </SheetHeader>

        {isLoading && (
          <div className="space-y-3 px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        )}
        {isError && (
          <p className="px-4 text-sm text-destructive">
            Couldn't load this attempt.
          </p>
        )}

        {r && (
          <div className="space-y-4 px-4 pb-6">
            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border p-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">Score</dt>
                <dd className="text-base font-semibold tabular-nums">
                  {r.score ?? "—"}/{r.total_questions}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Rank</dt>
                <dd className="text-base font-semibold tabular-nums">
                  {r.rank ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Time</dt>
                <dd className="text-base font-semibold tabular-nums">
                  {formatDuration(r.time_taken_ms)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Finished</dt>
                <dd className="font-medium">{formatDateTime(r.finished_at)}</dd>
              </div>
            </dl>

            <ol className="space-y-2">
              {r.questions.map((q) => {
                const Icon = !q.answered
                  ? CircleDashed
                  : q.is_correct
                    ? CheckCircle2
                    : XCircle
                const verdict = !q.answered
                  ? "Not answered"
                  : q.is_correct
                    ? "Correct"
                    : "Incorrect"
                return (
                  <li
                    key={q.question_id}
                    className="rounded-lg border border-border p-3"
                  >
                    <div className="flex items-start gap-2">
                      <Icon
                        aria-hidden
                        className={`mt-0.5 size-4 shrink-0 ${
                          !q.answered
                            ? "text-muted-foreground"
                            : q.is_correct
                              ? "text-emerald-600"
                              : "text-destructive"
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-semibold">
                          {q.index}. {q.question_text_en ?? "Question removed"}{" "}
                          <span className="sr-only">— {verdict}</span>
                        </p>
                        {q.question_text_kh && (
                          <p className="text-[11px] text-muted-foreground">
                            {q.question_text_kh}
                          </p>
                        )}
                        <div className="grid gap-1 text-[11px] sm:grid-cols-2">
                          <div>
                            <span className="text-muted-foreground">
                              Answer:{" "}
                            </span>
                            {q.answered
                              ? q.answer
                                ? describeAnswer(
                                    q.question_type,
                                    q.content,
                                    q.answer,
                                    "answer"
                                  )
                                : "not recorded"
                              : "—"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Correct:{" "}
                            </span>
                            {describeAnswer(
                              q.question_type,
                              q.content,
                              q.correct_answer,
                              "correct"
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {verdict}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
