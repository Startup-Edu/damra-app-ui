import { useState } from "react"
import { Download, FileJson } from "lucide-react"

import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  FormDialog,
  SearchableSelect,
  StatCard,
  StatGrid,
} from "@/components/ui/shared"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useOnChange } from "@/hooks/use-on-change"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { useGradeCategoriesQuery } from "../../_grade/_hooks/useGradeCategory"
import { useImportQuestionsMutation } from "../_hooks/useQuestion"
import { DIFFICULTIES } from "../_lib/labels"
import type { DifficultyEnum } from "../_types/question.types"
import { ImportPreview } from "./import/ImportPreview"
import { parseAndValidateImportPayload } from "./import/importValidation.util"
import { SAMPLE_IMPORT_TEMPLATE } from "./import/sampleTemplate.data"

const DEFAULTS = {
  gradeId: "",
  categoryId: "",
  difficulty: "EASY" as DifficultyEnum,
  xpValue: "10",
  timeLimit: "",
}

function downloadTemplate() {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(SAMPLE_IMPORT_TEMPLATE, null, 2)], {
      type: "application/json",
    })
  )
  const link = document.createElement("a")
  link.href = url
  link.download = "questions_import_template.json"
  link.click()
  URL.revokeObjectURL(url)
}

/** Adds many questions at once from a JSON file. */
export function QuestionImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [json, setJson] = useState("")
  const [fileName, setFileName] = useState("")
  const [defaults, setDefaults] = useState(DEFAULTS)
  const [error, setError] = useState("")
  const [result, setResult] = useState<{
    sent: number
    added: number
  } | null>(null)

  const grades = useGradesQuery(1, 100, "", open)
  const allCategories = useCategoriesQuery(1, 100, "", true, open)
  const gradeCategories = useGradeCategoriesQuery(
    defaults.gradeId,
    open && !!defaults.gradeId
  )
  const ofGrade = (defaults.gradeId && gradeCategories.data?.data) || []
  const categories = ofGrade.length ? ofGrade : (allCategories.data?.data ?? [])
  const importQuestions = useImportQuestionsMutation()

  const reset = () => {
    setJson("")
    setFileName("")
    setDefaults(DEFAULTS)
    setError("")
    setResult(null)
  }
  useOnChange([open], () => {
    if (open) reset()
  })

  const set = (change: Partial<typeof DEFAULTS>) =>
    setDefaults({ ...defaults, ...change })

  const readFile = async (file: File | undefined) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".json")) {
      setError("Choose a .json file.")
      return
    }
    setError("")
    setFileName(file.name)
    setJson(await file.text())
  }

  const { parsedItems, validCount, duplicateCount, invalidCount } =
    parseAndValidateImportPayload(
      json,
      defaults.gradeId,
      defaults.categoryId,
      defaults.difficulty,
      Number(defaults.xpValue),
      defaults.timeLimit
    )

  const handleSubmit = () => {
    if (result) return reset()
    const questions = parsedItems
      .filter((i) => i.isValid)
      .map((i) => i.processedPayload!)
    setError("")
    importQuestions.mutate(
      { questions },
      {
        onSuccess: (res) =>
          setResult({ sent: questions.length, added: res.data?.length ?? 0 }),
        onError: (e) => setError(e.message || "Couldn't import. Try again."),
      }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={result ? "Import finished" : "Import questions"}
      description={
        result
          ? undefined
          : "Add many questions at once from a JSON file. Questions you already have are skipped."
      }
      onSubmit={handleSubmit}
      isDirty={!!json && !result}
      isPending={importQuestions.isPending}
      submitLabel={
        result
          ? "Import more"
          : validCount === 1
            ? "Import 1 question"
            : validCount
              ? `Import ${validCount} questions`
              : "Import"
      }
      submitDisabled={!result && validCount === 0}
      cancelLabel={result ? "Close" : "Cancel"}
      error={error}
      footerStart={
        !result && (
          <Button type="button" variant="ghost" onClick={downloadTemplate}>
            <Download /> Download an example
          </Button>
        )
      }
    >
      {result ? (
        <>
          <Alert variant={result.added ? "success" : "warning"}>
            {result.added === 0
              ? "Nothing was added: all of these questions already exist."
              : result.added < result.sent
                ? "The questions that already existed were skipped."
                : "All questions were added."}
          </Alert>
          <StatGrid>
            <StatCard variant="soft" label="In the file" value={result.sent} />
            <StatCard variant="soft" label="Added" value={result.added} />
            <StatCard
              variant="soft"
              label="Skipped"
              value={result.sent - result.added}
            />
          </StatGrid>
        </>
      ) : (
        <>
          <Tabs defaultValue="file">
            <TabsList variant="segmented">
              <TabsTrigger value="file">File</TabsTrigger>
              <TabsTrigger value="paste">Paste</TabsTrigger>
            </TabsList>
            <TabsContent value="file">
              <div className="relative flex flex-col items-center gap-1 rounded-lg border border-dashed border-input px-4 py-6 text-center transition-colors duration-120 focus-within:border-ring focus-within:outline-3 focus-within:outline-ring/20 hover:bg-muted">
                <FileJson
                  aria-hidden
                  className="mb-1 size-5 text-muted-foreground"
                />
                <span className="text-sm font-medium">
                  {fileName || "Choose a .json file or drop it here"}
                </span>
                {/* Covers the box, so dropping a file works by itself. */}
                <input
                  type="file"
                  accept=".json"
                  aria-label="Questions file"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(e) => {
                    readFile(e.target.files?.[0])
                    e.target.value = ""
                  }}
                />
              </div>
            </TabsContent>
            <TabsContent value="paste">
              <Textarea
                aria-label="JSON"
                placeholder='[{ "question_type": "MCQ", "question_text_en": "…" }]'
                value={json}
                onChange={(e) => {
                  setFileName("")
                  setJson(e.target.value)
                }}
                className="max-h-64 min-h-32 font-mono"
              />
            </TabsContent>
          </Tabs>

          <FieldSet
            legend="For all questions"
            description="Choose a grade and category here, or leave them empty to use the ones in the file."
          >
            <FieldGroup>
              <Field label="Grade">
                <SearchableSelect
                  options={(grades.data?.data ?? []).map((g) => ({
                    value: g.id,
                    label: g.name_en,
                    description: g.name_kh,
                  }))}
                  value={defaults.gradeId}
                  onChange={(gradeId) => set({ gradeId, categoryId: "" })}
                  placeholder="From the file"
                  searchPlaceholder="Search grades"
                  isLoading={grades.isLoading}
                />
              </Field>
              <Field label="Category">
                <SearchableSelect
                  options={categories.map((c) => ({
                    value: c.id,
                    label: c.name_en,
                    description: c.name_kh,
                  }))}
                  value={defaults.categoryId}
                  onChange={(categoryId) => set({ categoryId })}
                  disabled={!defaults.gradeId || gradeCategories.isLoading}
                  sortable="asc"
                  placeholder={
                    defaults.gradeId ? "Choose a category" : "From the file"
                  }
                  searchPlaceholder="Search categories"
                />
              </Field>
            </FieldGroup>
          </FieldSet>

          <FieldSet
            legend="When the file doesn't say"
            description="Used only for questions that leave these out."
          >
            <FieldGroup columns={3}>
              <Field label="Difficulty">
                <Select
                  value={defaults.difficulty}
                  onValueChange={(difficulty) =>
                    set({ difficulty: difficulty as DifficultyEnum })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(DIFFICULTIES).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="XP">
                <Input
                  type="number"
                  min={0}
                  value={defaults.xpValue}
                  onChange={(e) => set({ xpValue: e.target.value })}
                />
              </Field>
              <Field label="Time limit (seconds)">
                <Input
                  type="number"
                  min={1}
                  placeholder="No limit"
                  value={defaults.timeLimit}
                  onChange={(e) => set({ timeLimit: e.target.value })}
                />
              </Field>
            </FieldGroup>
          </FieldSet>

          {parsedItems.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold">Preview</h3>
              <p role="status" className="text-sm text-muted-foreground">
                {[
                  `${validCount} ready`,
                  duplicateCount && `${duplicateCount} twice in the file`,
                  invalidCount && `${invalidCount} with problems`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <ImportPreview items={parsedItems} />
            </section>
          )}
        </>
      )}
    </FormDialog>
  )
}
