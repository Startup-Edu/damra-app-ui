import { useState } from "react"
import { Eye, X } from "lucide-react"

import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { RichText } from "@/components/ui/rich-text"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckRow,
  EmptyState,
  SearchableSelect,
  SearchInput,
  SortableList,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useLastValue } from "@/hooks/use-on-change"
import { plainText } from "@/lib/rich-text"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useQuestionQuery, useQuestionsQuery } from "../_hooks/useQuestion"
import { DIFFICULTIES, QUESTION_TYPES } from "../_lib/labels"
import type { QuestionItem } from "../_types/question.types"
import { QuestionDetailDialog } from "./QuestionDetailDialog"

/** What a list of picked questions shows; a full question fits too. */
export type PickedQuestion = Pick<
  QuestionItem,
  "id" | "question_type" | "question_text_en" | "question_text_kh"
> &
  Partial<Pick<QuestionItem, "difficulty_level" | "category">>

const textOf = (q: PickedQuestion) => q.question_text_en || q.question_text_kh

function QuestionSummary({ question }: { question: PickedQuestion }) {
  return (
    <>
      <span className="line-clamp-2 font-medium wrap-break-word">
        <RichText inline text={textOf(question)} />
      </span>
      <span className="block text-xs text-muted-foreground">
        {[
          question.difficulty_level && DIFFICULTIES[question.difficulty_level],
          QUESTION_TYPES[question.question_type],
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
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState(initialCategoryId)
  const [previewId, setPreviewId] = useState<string | null>(null)

  const categories = useCategoriesQuery(1, 100, "", true)
  const bank = useQuestionsQuery(
    1,
    100,
    useDebouncedValue(search, 350),
    categoryId || undefined
  )
  const shown = bank.data?.data ?? []
  const preview = useQuestionQuery(previewId)
  // Stays while the dialog slides away.
  const previewed = useLastValue(preview.data?.data ?? null)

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
      aria-label={`Preview ${plainText(textOf(q))}`}
      loading={previewId === q.id && preview.isFetching}
      onClick={() => setPreviewId(q.id)}
    >
      <Eye />
    </Button>
  )

  return (
    <>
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
            <QuestionRowSkeletons />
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
              getLabel={(q) => plainText(textOf(q))}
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
