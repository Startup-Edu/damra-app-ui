import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useQuestionQuery } from "../_hooks/useQuestion"
import {
  Award,
  Clock,
  AlertCircle,
  Tag,
  Gauge,
  Activity,
  Check,
  ArrowRight,
} from "lucide-react"

import type { QuestionItem } from "../_types/question.types"

interface QuestionDetailDialogProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  setOpen?: (open: boolean) => void
  questionId?: string | null
  question?: QuestionItem | null
}

export function QuestionDetailDialog({
  open,
  onOpenChange: propOnOpenChange,
  setOpen: propSetOpen,
  questionId: propQuestionId,
  question: propQuestion,
}: QuestionDetailDialogProps) {
  const onOpenChange = propOnOpenChange || propSetOpen || (() => {})
  const targetId = propQuestionId || propQuestion?.id || null
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuestionQuery(targetId || "", open && !!targetId)
  const question = response?.data || propQuestion

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case "EASY":
        return (
          <Badge className="border border-emerald-500/10 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
            Easy
          </Badge>
        )
      case "MEDIUM":
        return (
          <Badge className="border border-amber-500/10 bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400">
            Medium
          </Badge>
        )
      case "HARD":
        return (
          <Badge className="border border-rose-500/10 bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
            Hard
          </Badge>
        )
      default:
        return <Badge variant="outline">{difficulty}</Badge>
    }
  }

  const getQuestionTypeBadge = (type: string) => {
    return (
      <Badge variant="secondary" className="text-[10px] font-bold uppercase">
        {type}
      </Badge>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!flex h-[88vh] max-h-[90vh] w-[95vw] !flex-col !gap-0 overflow-hidden !p-0 sm:max-w-[900px] md:max-w-[900px]">
        <DialogHeader className="shrink-0 space-y-1.5 border-b p-6 pb-2">
          <div className="flex items-center gap-2">
            <DialogTitle className="text-base font-bold">
              Question Details & Validation
            </DialogTitle>
            {question && (
              <div className="ml-2 flex items-center gap-1.5">
                {getQuestionTypeBadge(question.question_type)}
                {getDifficultyBadge(question.difficulty_level)}
              </div>
            )}
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Read-only metadata parameters, interactive rendering, and answer
            grading specifications.
          </DialogDescription>
        </DialogHeader>

        {/* Main Body Viewport */}
        <div className="min-h-0 w-full flex-1 overflow-hidden">
          {isLoading ? (
            <div className="grid h-full min-h-0 grid-cols-1 md:grid-cols-12">
              {/* Left Column Skeleton */}
              <div className="space-y-5 border-border p-6 md:col-span-4 md:border-r">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>
              {/* Right Column Skeleton */}
              <div className="custom-scrollbar h-full space-y-6 overflow-y-auto p-6 md:col-span-8">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-20 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-24 w-full" />
                </div>
              </div>
            </div>
          ) : isError || !question ? (
            <div className="space-y-4 p-12 text-center text-muted-foreground">
              <AlertCircle className="mx-auto size-8 text-rose-500" />
              <p className="text-xs font-semibold">
                Failed to fetch the question details from the server.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="text-xs"
              >
                Retry Connection
              </Button>
            </div>
          ) : (
            <div className="grid h-full min-h-0 grid-cols-1 overflow-hidden md:grid-cols-12">
              {/* Left Column: Fixed Info parameters list */}
              <div className="custom-scrollbar h-full space-y-4 overflow-y-auto p-6 md:col-span-4 md:border-r">
                <h4 className="mb-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  Question Parameters
                </h4>

                {/* Category */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                  <Tag className="mt-0.5 size-4 text-muted-foreground" />
                  <div>
                    <span className="block text-[10px] font-semibold text-muted-foreground">
                      Category Link
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {question.category?.name_en || "-"}
                    </span>
                    {question.category?.name_kh && (
                      <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
                        {question.category?.name_kh}
                      </span>
                    )}
                  </div>
                </div>

                {/* Grade linkage */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                  <Gauge className="mt-0.5 size-4 text-muted-foreground" />
                  <div>
                    <span className="block text-[10px] font-semibold text-muted-foreground">
                      Grade Level
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {question.grade?.name_en || "-"}
                    </span>
                    {question.grade?.name_kh && (
                      <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
                        {question.grade?.name_kh}
                      </span>
                    )}
                  </div>
                </div>

                {/* XP Reward Value */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                  <Award className="mt-0.5 size-4 text-muted-foreground" />
                  <div>
                    <span className="block text-[10px] font-semibold text-muted-foreground">
                      XP Reward Value
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {question.xp_value} XP Points
                    </span>
                  </div>
                </div>

                {/* Time Limit */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                  <Clock className="mt-0.5 size-4 text-muted-foreground" />
                  <div>
                    <span className="block text-[10px] font-semibold text-muted-foreground">
                      Timer Limit
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {question.time_limit_seconds
                        ? `${question.time_limit_seconds} Seconds`
                        : "No Timer Limit"}
                    </span>
                  </div>
                </div>

                {/* Active Status */}
                <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                  <Activity className="mt-0.5 size-4 text-muted-foreground" />
                  <div>
                    <span className="block text-[10px] font-semibold text-muted-foreground">
                      Active Status
                    </span>
                    <span className="mt-1 block">
                      {question.is_active ? (
                        <Badge className="h-5 border-0 bg-emerald-500/10 text-[10px] text-emerald-500 hover:bg-emerald-500/10">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="h-5 border-0 bg-rose-500/10 text-[10px] text-rose-500 hover:bg-rose-500/10">
                          Inactive
                        </Badge>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Scrollable Question Content Rendering & Answer Key */}
              <div className="custom-scrollbar h-full space-y-4 overflow-y-auto p-6 md:col-span-8">
                {/* Question Texts */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    Question Context
                  </h4>

                  {/* English Question */}
                  <div className="rounded-xl border border-border bg-muted/20 p-4">
                    <div className="mb-2 text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                      English translation
                    </div>
                    <div
                      className="prose dark:prose-invert text-xs leading-relaxed text-foreground"
                      dangerouslySetInnerHTML={{
                        __html: question.question_text_en,
                      }}
                    />
                  </div>

                  {/* Khmer Question */}
                  <div className="rounded-xl border border-border bg-muted/20 p-4">
                    <div className="mb-2 text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                      Khmer translation
                    </div>
                    <div
                      className="text-xs leading-relaxed text-foreground"
                      dangerouslySetInnerHTML={{
                        __html: question.question_text_kh,
                      }}
                    />
                  </div>
                </div>

                {/* Answer Keys & Options Configuration */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
                  <h4 className="border-b pb-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    Answers Validation Keys
                  </h4>

                  {/* MCQ Options Check */}
                  {question.question_type === "MCQ" && (
                    <div className="space-y-2">
                      {(question.content?.options || []).map(
                        (o, idx: number) => {
                          const isCorrect =
                            String(o.id) ===
                            String(question.validation?.correct_option_id)
                          return (
                            <div
                              key={o.id}
                              className={`flex items-center gap-3 rounded-lg border p-3 text-xs transition-colors ${
                                isCorrect
                                  ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                  : "border-border bg-background"
                              }`}
                            >
                              <span className="text-[10px] font-bold text-muted-foreground">
                                Choice {idx + 1}
                              </span>
                              <div className="flex-1">
                                <span className="font-medium">{o.text_en}</span>
                                <span className="block text-[10px] text-muted-foreground">
                                  {o.text_kh}
                                </span>
                              </div>
                              {isCorrect && (
                                <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                              )}
                            </div>
                          )
                        }
                      )}
                    </div>
                  )}

                  {/* Multi-Select Options Check */}
                  {question.question_type === "MULTI_SELECT" && (
                    <div className="space-y-2">
                      {(question.content?.options || []).map(
                        (o, idx: number) => {
                          const correctIds =
                            question.validation?.correct_option_ids || []
                          const isCorrect = correctIds.includes(o.id)
                          return (
                            <div
                              key={o.id}
                              className={`flex items-center gap-3 rounded-lg border p-3 text-xs transition-colors ${
                                isCorrect
                                  ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                  : "border-border bg-background"
                              }`}
                            >
                              <span className="text-[10px] font-bold text-muted-foreground">
                                Choice {idx + 1}
                              </span>
                              <div className="flex-1">
                                <span className="font-medium">{o.text_en}</span>
                                <span className="block text-[10px] text-muted-foreground">
                                  {o.text_kh}
                                </span>
                              </div>
                              {isCorrect && (
                                <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                              )}
                            </div>
                          )
                        }
                      )}
                    </div>
                  )}

                  {/* True / False Check */}
                  {question.question_type === "TRUE_FALSE" && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {[true, false].map((val) => {
                        const isCorrect =
                          question.validation?.correct_answer === val
                        return (
                          <div
                            key={String(val)}
                            className={`rounded-lg border p-3 text-center font-semibold transition-colors ${
                              isCorrect
                                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                                : "border-border bg-background"
                            }`}
                          >
                            <div className="text-[9px] tracking-wider text-muted-foreground uppercase">
                              Choice
                            </div>
                            <div className="mt-1 flex items-center justify-center gap-1.5">
                              {val ? "True" : "False"}
                              {isCorrect && <Check className="size-3.5" />}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Fill in the Blanks Check */}
                  {question.question_type === "FILL_BLANK" && (
                    <div className="space-y-3">
                      {(question.validation?.correct_blanks || []).map(
                        (b, idx: number) => (
                          <div
                            key={b.id}
                            className="space-y-2 rounded-lg border border-border bg-background p-3 text-xs"
                          >
                            <div className="flex items-center justify-between border-b border-border pb-1.5">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">
                                Blank Target #{idx + 1}
                              </span>
                              <Badge
                                variant={
                                  b.is_case_sensitive ? "default" : "secondary"
                                }
                                className="h-4.5 px-1.5 text-[8px] font-semibold uppercase"
                              >
                                {b.is_case_sensitive
                                  ? "Case Sensitive"
                                  : "Insensitive"}
                              </Badge>
                            </div>
                            <div>
                              <span className="mb-1 block text-[9px] text-muted-foreground">
                                Accepted answers list:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {(b.accepted_answers || []).map(
                                  (ans: string, aidx: number) => (
                                    <Badge
                                      key={aidx}
                                      variant="outline"
                                      className="border-emerald-500/10 bg-emerald-500/5 px-2 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-400"
                                    >
                                      {ans}
                                    </Badge>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* Matching Column Check */}
                  {question.question_type === "MATCHING" && (
                    <div className="space-y-3 text-xs">
                      <div className="mb-1 text-[10px] font-semibold text-muted-foreground">
                        Correct Match Pairs Configuration:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(question.validation?.correct_pairs || []).map(
                          (p, idx: number) => {
                            const leftItem = (
                              question.content?.left_side || []
                            ).find((l) => l.id === p.left_id)
                            const rightItem = (
                              question.content?.right_side || []
                            ).find((r) => r.id === p.right_id)
                            return (
                              <div
                                key={idx}
                                className="flex items-center gap-2 rounded-lg border border-emerald-500/15 bg-emerald-500/5 p-2 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"
                              >
                                <span>{leftItem?.text_en || "(Left)"}</span>
                                <ArrowRight className="size-3 shrink-0" />
                                <span>{rightItem?.text_en || "(Right)"}</span>
                              </div>
                            )
                          }
                        )}
                      </div>
                    </div>
                  )}

                  {/* Ordering Sequence Check */}
                  {question.question_type === "ORDER" && (
                    <div className="space-y-2">
                      <div className="mb-1 text-[10px] font-semibold text-muted-foreground">
                        Items in Correct Grading Sequence:
                      </div>
                      {(question.validation?.correct_order || []).map(
                        (id: string, idx: number) => {
                          const item = (question.content?.items || []).find(
                            (i) => i.id === id
                          )
                          return (
                            <div
                              key={id}
                              className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 text-xs"
                            >
                              <Badge className="flex size-5 shrink-0 items-center justify-center rounded-full border-none bg-emerald-500 p-0 text-[10px] font-bold text-white">
                                {idx + 1}
                              </Badge>
                              <div className="flex-1">
                                <span className="font-semibold">
                                  {item?.text_en}
                                </span>
                                <span className="block text-[10px] text-muted-foreground">
                                  {item?.text_kh}
                                </span>
                              </div>
                            </div>
                          )
                        }
                      )}
                    </div>
                  )}
                </div>

                {/* Explanations */}
                {(question.explanation_en || question.explanation_kh) && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                      Solution Explanation Hints
                    </h4>

                    {question.explanation_en && (
                      <div className="rounded-xl border border-border bg-muted/20 p-4">
                        <div className="mb-2 text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                          English Explanation
                        </div>
                        <div
                          className="prose dark:prose-invert text-xs leading-relaxed text-foreground"
                          dangerouslySetInnerHTML={{
                            __html: question.explanation_en,
                          }}
                        />
                      </div>
                    )}

                    {question.explanation_kh && (
                      <div className="rounded-xl border border-border bg-muted/20 p-4">
                        <div className="mb-2 text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                          Khmer Explanation
                        </div>
                        <div
                          className="text-xs leading-relaxed text-foreground"
                          dangerouslySetInnerHTML={{
                            __html: question.explanation_kh,
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t bg-muted/40 p-6 pt-3 pb-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="!h-9 text-xs"
          >
            Close Detail
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
