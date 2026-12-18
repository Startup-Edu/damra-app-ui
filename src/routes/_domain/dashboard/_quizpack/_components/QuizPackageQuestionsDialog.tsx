import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckRow,
  EmptyState,
  FormDialog,
  SearchableSelect,
  SearchInput,
  SortableList,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useOnChange } from "@/hooks/use-on-change"
import { cleanText } from "@/lib/utils"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useQuestionsQuery } from "../../_question/_hooks/useQuestion"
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

const DIFFICULTY = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" }

const labelOf = (q: QuestionItem) =>
  cleanText(q.question_text_en) || cleanText(q.question_text_kh)

function QuestionSummary({ question }: { question: QuestionItem }) {
  return (
    <>
      <span className="line-clamp-2 font-medium wrap-break-word">
        {labelOf(question)}
      </span>
      <span className="block text-xs text-muted-foreground">
        {[
          DIFFICULTY[question.difficulty_level] ?? DIFFICULTY.EASY,
          question.question_type,
          question.category?.name_en,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </>
  )
}

/** The package's questions in order, whichever way the API sent them. */
function attachedQuestions(pkg: QuizPackageItem | undefined): QuestionItem[] {
  const attached =
    pkg?.questions ??
    [...(pkg?.package_questions ?? [])]
      .sort((a, b) => a.sequence_order - b.sequence_order)
      .map((pq) => pq.question)
      .filter(Boolean)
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
      description="Pick questions, then put them in the order students should get them."
      onSubmit={handleSubmit}
      isDirty={
        !!pkg &&
        selected.map((q) => q.id).join() !== attached.map((q) => q.id).join()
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
            <TabsTrigger value="order" count={selected.length}>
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

          <TabsContent value="order">
            {selected.length === 0 ? (
              <EmptyState
                title="No questions picked yet"
                description="Pick some first, then put them in order here."
                actionLabel="Pick questions"
                onAction={() => setTab("pick")}
              />
            ) : (
              <SortableList
                items={selected}
                onReorder={setSelected}
                onRemove={(q) => remove([q])}
                getLabel={labelOf}
                renderItem={(q) => <QuestionSummary question={q} />}
              />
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
