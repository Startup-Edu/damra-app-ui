import { useRef, useState } from "react"
import { Eye, X } from "lucide-react"

import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { RichText } from "@/components/ui/rich-text"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckRow,
  DataTablePagination,
  EmptyState,
  SearchableSelect,
  SearchInput,
  SegmentedControl,
  SortableList,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useLastValue } from "@/hooks/use-on-change"
import { plainText } from "@/lib/rich-text"
import {
  usePreferencesStore,
  type QuestionLanguage,
} from "@/store/usePreferencesStore"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { useGradeCategoriesQuery } from "../../_grade/_hooks/useGradeCategory"
import { useQuestionQuery, useQuestionsQuery } from "../_hooks/useQuestion"
import { DIFFICULTIES, QUESTION_TYPES } from "../_lib/labels"
import type { QuestionItem } from "../_types/question.types"
import { QuestionDetailDialog } from "./QuestionDetailDialog"

/** What a list of picked questions shows; a full question fits too. */
export type PickedQuestion = Pick<
  QuestionItem,
  "id" | "question_type" | "question_text_en" | "question_text_kh"
> &
  Partial<Pick<QuestionItem, "difficulty_level" | "grade" | "category">>

const PAGE_SIZE = 20

const toOption = (item: { id: string; name_en: string; name_kh: string }) => ({
  value: item.id,
  label: item.name_en,
  description: item.name_kh || undefined,
})

/** The question in the chosen language, or in the other if that one is missing. */
const textOf = (q: PickedQuestion, language: QuestionLanguage) =>
  language === "kh"
    ? q.question_text_kh || q.question_text_en
    : q.question_text_en || q.question_text_kh

const LANGUAGES: { value: QuestionLanguage; label: string }[] = [
  { value: "en", label: "English" },
  { value: "kh", label: "Khmer" },
]

function LanguageSwitch() {
  const { questionLanguage, setQuestionLanguage } = usePreferencesStore()
  return (
    <SegmentedControl
      label="Question language"
      size="xs"
      options={LANGUAGES}
      value={questionLanguage}
      onChange={setQuestionLanguage}
    />
  )
}

function QuestionSummary({ question }: { question: PickedQuestion }) {
  const language = usePreferencesStore((s) => s.questionLanguage)
  const text = textOf(question, language)
  return (
    <>
      <span
        lang={text === question.question_text_kh ? "km" : "en"}
        className="line-clamp-2 font-medium wrap-break-word"
      >
        <RichText inline text={text} />
      </span>
      <span className="block text-xs text-muted-foreground">
        {[
          question.difficulty_level && DIFFICULTIES[question.difficulty_level],
          QUESTION_TYPES[question.question_type],
          question.grade?.name_en,
          question.category?.name_en,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </>
  )
}

/**
 * Pick questions from the bank, for use inside a FormDialog. Mount it when the
 * dialog opens, so that its search starts empty.
 */
export function QuestionPicker({
  selected,
  onChange,
  ordered = false,
  initialCategoryId = "",
}: {
  selected: PickedQuestion[]
  onChange: (questions: PickedQuestion[]) => void
  /** Lets people put the selected questions in order. */
  ordered?: boolean
  initialCategoryId?: string
}) {
  const [tab, setTab] = useState("pick")
  const language = usePreferencesStore((s) => s.questionLanguage)
  const topRef = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [gradeId, setGradeId] = useState("")
  const [categoryId, setCategoryId] = useState(initialCategoryId)
  const [previewId, setPreviewId] = useState<string | null>(null)

  const [gradesOpened, setGradesOpened] = useState(false)
  // A category chosen beforehand needs the list for its name.
  const [categoriesOpened, setCategoriesOpened] = useState(!!initialCategoryId)
  const grades = useGradesQuery(1, 100, "", gradesOpened)
  const allCategories = useCategoriesQuery(1, 100, "", true, categoriesOpened)
  const gradeCategories = useGradeCategoriesQuery(gradeId, categoriesOpened)
  // A grade without categories of its own can use all of them.
  const ofGrade = (gradeId && gradeCategories.data?.data) || []
  const categories = ofGrade.length ? ofGrade : (allCategories.data?.data ?? [])
  const bank = useQuestionsQuery(
    page,
    PAGE_SIZE,
    useDebouncedValue(search, 350),
    categoryId || undefined,
    gradeId || undefined
  )
  const shown = bank.data?.data ?? []
  const preview = useQuestionQuery(previewId)
  // Stays while the dialog slides away.
  const previewed = useLastValue(preview.data?.data ?? null)

  /** Every new list starts at its top. */
  const goTo = (next: number) => {
    setPage(next)
    topRef.current?.closest("[data-slot=dialog-body]")?.scrollTo?.({ top: 0 })
  }

  const labelOf = (q: PickedQuestion) => plainText(textOf(q, language))
  const isSelected = (q: PickedQuestion) => selected.some((s) => s.id === q.id)
  const add = (questions: PickedQuestion[]) =>
    onChange([...selected, ...questions.filter((q) => !isSelected(q))])
  const remove = (questions: PickedQuestion[]) =>
    onChange(selected.filter((s) => !questions.some((q) => q.id === s.id)))
  const allShownSelected = shown.length > 0 && shown.every(isSelected)

  const previewButton = (q: PickedQuestion) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="text-muted-foreground"
      aria-label={`Preview ${labelOf(q)}`}
      loading={previewId === q.id && preview.isFetching}
      onClick={() => setPreviewId(q.id)}
    >
      <Eye />
    </Button>
  )

  return (
    <>
      <Tabs ref={topRef} value={tab} onValueChange={setTab}>
        {/* The dialog scrolls behind the tabs and filters. Phones are short, so
            there only the filters stay. The row starts where it sticks, over the
            dialog's 4px of top space, so it never moves. */}
        <div className="z-10 flex items-center justify-between gap-3 bg-popover sm:sticky sm:-top-1 sm:-mt-1 sm:pt-1">
          <TabsList className="min-w-0 flex-1">
            <TabsTrigger value="pick">Pick questions</TabsTrigger>
            <TabsTrigger value="selected" count={selected.length}>
              Selected
            </TabsTrigger>
          </TabsList>
          <LanguageSwitch />
        </div>

        <TabsContent value="pick" className="space-y-3">
          <div className="sticky -top-1 z-10 -mt-4 flex flex-wrap gap-2 border-b border-border/60 bg-popover pt-4 pb-3 sm:top-9 sm:pointer-coarse:top-13">
            <SearchInput
              placeholder="Search questions"
              value={search}
              onValueChange={(value) => {
                setSearch(value)
                goTo(1)
              }}
              isLoading={bank.isFetching}
              // Enter would otherwise send the form.
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              containerClassName="w-full sm:w-auto sm:flex-1"
            />
            <SearchableSelect
              options={(grades.data?.data ?? []).map(toOption)}
              isLoading={grades.isLoading}
              onOpen={() => setGradesOpened(true)}
              value={gradeId}
              onChange={(id) => {
                setGradeId(id)
                setCategoryId("")
                goTo(1)
              }}
              placeholder="All grades"
              searchPlaceholder="Search grades"
              className="min-w-0 flex-1 sm:w-40 sm:flex-none"
            />
            <SearchableSelect
              options={categories.map(toOption)}
              isLoading={allCategories.isLoading || gradeCategories.isLoading}
              onOpen={() => setCategoriesOpened(true)}
              value={categoryId}
              onChange={(id) => {
                setCategoryId(id)
                goTo(1)
              }}
              sortable="asc"
              placeholder="All categories"
              searchPlaceholder="Search categories"
              className="min-w-0 flex-1 sm:w-44 sm:flex-none"
            />
          </div>
          {bank.isLoading ? (
            <QuestionRowSkeletons />
          ) : bank.isError ? (
            <EmptyState variant="error" onAction={() => bank.refetch()} />
          ) : shown.length === 0 ? (
            <EmptyState
              variant="filter"
              description="No question matches this search and these filters."
              onClear={() => {
                setSearch("")
                setGradeId("")
                setCategoryId("")
                goTo(1)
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
                  <div key={q.id} className="flex items-center gap-1">
                    <div className="min-w-0 flex-1">
                      <CheckRow
                        checked={isSelected(q)}
                        onCheckedChange={(checked) =>
                          (checked ? add : remove)([q])
                        }
                      >
                        <QuestionSummary question={q} />
                      </CheckRow>
                    </div>
                    {previewButton(q)}
                  </div>
                ))}
              </div>
              <DataTablePagination
                page={page}
                totalPages={bank.data?.total_pages ?? 1}
                totalElements={bank.data?.total_elements}
                limit={PAGE_SIZE}
                onPageChange={goTo}
                entityLabel="questions"
                // -5 is the space the dialog keeps below its content.
                className="sticky -bottom-5 z-10 -mb-5 bg-popover px-0 sm:px-0"
              />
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
          ) : ordered ? (
            <SortableList
              items={selected}
              onReorder={onChange}
              onRemove={(q) => remove([q])}
              getLabel={labelOf}
              renderItem={(q) => (
                <div className="flex items-center gap-1">
                  <div className="min-w-0 flex-1">
                    <QuestionSummary question={q} />
                  </div>
                  {previewButton(q)}
                </div>
              )}
            />
          ) : (
            <ul className="divide-y divide-border/60">
              {selected.map((q) => (
                <li key={q.id} className="flex items-center gap-2 py-2">
                  <div className="min-w-0 flex-1 text-sm">
                    <QuestionSummary question={q} />
                  </div>
                  {previewButton(q)}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground"
                    aria-label={`Remove ${labelOf(q)}`}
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

      {preview.isError && (
        <Alert variant="destructive">
          Couldn't load this question. It may have been deleted.
        </Alert>
      )}
      <QuestionDetailDialog
        question={previewed}
        open={!!previewId && !!preview.data}
        onOpenChange={(open) => !open && setPreviewId(null)}
      />
    </>
  )
}

export function QuestionRowSkeletons() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-14" />
      ))}
    </div>
  )
}
