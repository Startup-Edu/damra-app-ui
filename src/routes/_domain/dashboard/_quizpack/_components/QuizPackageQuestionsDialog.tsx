import { useMemo, useState } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RichText } from "@/components/ui/rich-text"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckRow,
  EmptyState,
  FormDialog,
  SearchableSelect,
  SearchInput,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useOnChange } from "@/hooks/use-on-change"
import { plainText } from "@/lib/rich-text"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useQuestionsQuery } from "../../_question/_hooks/useQuestion"
import { DIFFICULTIES, QUESTION_TYPES } from "../../_question/_lib/labels"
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

const textOf = (q: QuestionItem) => q.question_text_en || q.question_text_kh

function QuestionSummary({ question }: { question: QuestionItem }) {
  return (
    <>
      <span className="line-clamp-2 font-medium wrap-break-word">
        <RichText inline text={textOf(question)} />
      </span>
      <span className="block text-xs text-muted-foreground">
        {[
          DIFFICULTIES[question.difficulty_level],
          QUESTION_TYPES[question.question_type],
          question.category?.name_en,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </>
  )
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
  const [tab, setTab] = useState("pick")
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [selected, setSelected] = useState<QuestionItem[]>([])
  const [serverError, setServerError] = useState("")

  const packageQuery = useQuizPackageQuery(quizpack.id, open)
  const pkg = packageQuery.data?.data
  const attached = useMemo(() => attachedQuestions(pkg), [pkg])
  const categories = useCategoriesQuery(1, 100, "", true)
  const bank = useQuestionsQuery(
    1,
    100,
    useDebouncedValue(search, 350),
    categoryId || undefined
  )
  const shown = bank.data?.data ?? []
  const sync = useSyncQuizPackageQuestionsMutation()

  useOnChange([open], () => {
    setTab("pick")
    setSearch("")
    setCategoryId("")
    setServerError("")
  })
  useOnChange([open, attached], () => setSelected(attached))

  const isSelected = (q: QuestionItem) => selected.some((s) => s.id === q.id)
  const add = (questions: QuestionItem[]) =>
    setSelected([...selected, ...questions.filter((q) => !isSelected(q))])
  const remove = (questions: QuestionItem[]) =>
    setSelected(selected.filter((s) => !questions.some((q) => q.id === s.id)))
  const allShownSelected = shown.length > 0 && shown.every(isSelected)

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
        <RowSkeletons />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="pick">Pick questions</TabsTrigger>
            <TabsTrigger value="selected" count={selected.length}>
              Selected
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pick" className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <SearchInput
                placeholder="Search questions"
                value={search}
                onValueChange={setSearch}
                // Enter would otherwise send the form.
                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                containerClassName="min-w-48 flex-1"
              />
              <SearchableSelect
                options={(categories.data?.data ?? []).map((c) => ({
                  value: c.id,
                  label: c.name_en,
                  description: c.name_kh || undefined,
                }))}
                value={categoryId}
                onChange={setCategoryId}
                sortable="asc"
                placeholder="All categories"
                searchPlaceholder="Search categories"
                className="w-full sm:w-52"
              />
            </div>
            {bank.isLoading ? (
              <RowSkeletons />
            ) : bank.isError ? (
              <EmptyState variant="error" onAction={() => bank.refetch()} />
            ) : shown.length === 0 ? (
              <EmptyState
                variant="filter"
                description="No question matches this search and category."
                onClear={() => {
                  setSearch("")
                  setCategoryId("")
                }}
              />
            ) : (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => (allShownSelected ? remove : add)(shown)}
                >
                  {allShownSelected
                    ? "Clear these"
                    : `Select all ${shown.length} shown`}
                </Button>
                <div className="space-y-1">
                  {shown.map((q) => (
                    <CheckRow
                      key={q.id}
                      checked={isSelected(q)}
                      onCheckedChange={(checked) =>
                        (checked ? add : remove)([q])
                      }
                    >
                      <QuestionSummary question={q} />
                    </CheckRow>
                  ))}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="selected">
            {selected.length === 0 ? (
              <EmptyState
                title="No questions picked yet"
                actionLabel="Pick questions"
                onAction={() => setTab("pick")}
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {selected.map((q) => (
                  <li key={q.id} className="flex items-center gap-2 py-2">
                    <div className="min-w-0 flex-1 text-sm">
                      <QuestionSummary question={q} />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground"
                      aria-label={`Remove ${plainText(textOf(q))}`}
                      onClick={() => remove([q])}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      )}
    </FormDialog>
  )
}

function RowSkeletons() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-14" />
      ))}
    </div>
  )
}
