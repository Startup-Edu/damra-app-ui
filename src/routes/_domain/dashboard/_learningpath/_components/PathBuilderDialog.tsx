import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  CheckRow,
  ConfirmationModal,
  EmptyState,
  FormDialog,
  SortableList,
} from "@/components/ui/shared"
import { useOnChange } from "@/hooks/use-on-change"
import { useQuizPackagesQuery } from "../../_quizpack/_hooks/useQuizpack"
import type { QuizPackageItem } from "../../_quizpack/_types/quizpack.types"
import {
  useLearningPathQuery,
  useLearningPathsQuery,
  useSyncQuizPackagesMutation,
} from "../_hooks/useLearningPath"
import type { LearningPathItem } from "../_types/learningpath.types"

interface PathBuilderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  learningPath: LearningPathItem | null
}

const packagesOf = (path: LearningPathItem) =>
  path.quiz_packages || path.quizPackages || []

const factsOf = (pkg: QuizPackageItem) =>
  [
    pkg.is_free ? "Free" : `${pkg.price_coins} coins`,
    `${pkg.questions_per_session ?? 10} questions per session`,
  ].join(" · ")

export function PathBuilderDialog({
  open,
  onOpenChange,
  learningPath,
}: PathBuilderDialogProps) {
  const { data, isLoading, isError, refetch } = useLearningPathQuery(
    learningPath?.id || "",
    open
  )
  const path = data?.data
  const attached = useMemo(() => (path ? packagesOf(path) : []), [path])
  const [ordered, setOrdered] = useState<QuizPackageItem[]>([])
  const [serverError, setServerError] = useState("")
  const [attachOpen, setAttachOpen] = useState(false)
  const [toDetach, setToDetach] = useState<QuizPackageItem | null>(null)
  const sync = useSyncQuizPackagesMutation()

  useOnChange([open, attached], () => {
    setOrdered(attached)
    setServerError("")
  })

  const isDirty =
    ordered.length === attached.length &&
    ordered.some((pkg, i) => pkg.id !== attached[i].id)

  const save = (ids: string[], message: string, onSaved?: () => void) => {
    if (!path) return
    setServerError("")
    sync.mutate(
      { id: path.id, packageIds: ids },
      {
        onSuccess: () => {
          toast.success(message)
          onSaved?.()
        },
        onError: (error) => setServerError(error.message),
      }
    )
  }

  return (
    <>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        size="lg"
        title={`Quiz packages in ${learningPath?.title_en ?? "this path"}`}
        description="Students unlock these one after another, from top to bottom."
        onSubmit={() =>
          save(
            ordered.map((p) => p.id),
            "Order saved"
          )
        }
        isDirty={isDirty}
        isPending={sync.isPending}
        submitLabel="Save order"
        submitDisabled={!isDirty}
        cancelLabel="Close"
        error={attachOpen || toDetach ? undefined : serverError}
        footerStart={
          isDirty && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOrdered(attached)}
            >
              Undo changes
            </Button>
          )
        }
      >
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : isError && !path ? (
          <EmptyState variant="error" onAction={() => refetch()} />
        ) : ordered.length === 0 ? (
          <EmptyState
            title="No quiz packages yet"
            description="Attach the packages students should work through."
            actionLabel="Attach packages"
            onAction={() => setAttachOpen(true)}
          />
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAttachOpen(true)}
            >
              <Plus /> Attach packages
            </Button>
            <SortableList
              items={ordered}
              onReorder={setOrdered}
              onRemove={setToDetach}
              getLabel={(pkg) => pkg.title}
              renderItem={(pkg) => (
                <>
                  <div className="font-medium wrap-break-word">{pkg.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {factsOf(pkg)}
                  </div>
                </>
              )}
            />
          </>
        )}
      </FormDialog>

      {path && (
        <AttachPackagesDialog
          open={open && attachOpen}
          onOpenChange={setAttachOpen}
          path={path}
          attached={ordered}
          isPending={sync.isPending}
          error={serverError}
          onSave={(ids) =>
            save(ids, "Quiz packages updated", () => setAttachOpen(false))
          }
        />
      )}

      <ConfirmationModal
        open={!!toDetach}
        onOpenChange={(next) => !next && setToDetach(null)}
        title="Detach this quiz package?"
        description={
          <>
            <span className="font-medium text-foreground">
              {toDetach?.title}
            </span>{" "}
            will leave this learning path. The package itself stays.
            {serverError && (
              <span className="mt-2 block text-destructive">{serverError}</span>
            )}
          </>
        }
        confirmText="Detach"
        onConfirm={() =>
          save(
            ordered.filter((p) => p.id !== toDetach?.id).map((p) => p.id),
            "Quiz package detached",
            () => setToDetach(null)
          )
        }
        isPending={sync.isPending}
      />
    </>
  )
}

function AttachPackagesDialog({
  open,
  onOpenChange,
  path,
  attached,
  onSave,
  isPending,
  error,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  path: LearningPathItem
  attached: QuizPackageItem[]
  onSave: (ids: string[]) => void
  isPending: boolean
  error: string
}) {
  const [selected, setSelected] = useState<string[]>([])
  useOnChange([open], () => setSelected(attached.map((p) => p.id)))

  const categoryId = path.category_id || path.category?.id || ""
  const gradeId = path.grade_id || path.grade?.id || ""
  const packages = useQuizPackagesQuery(
    1,
    100,
    "",
    categoryId || undefined,
    open
  )
  const siblings = useLearningPathsQuery(
    1,
    100,
    "",
    categoryId || undefined,
    gradeId || undefined,
    open && !!(categoryId && gradeId)
  )
  /** Title of the other path of this grade and category that has the package. */
  const takenBy = new Map(
    (siblings.data?.data ?? [])
      .filter((p) => p.id !== path.id)
      .flatMap((p) => packagesOf(p).map((pkg) => [pkg.id, p.title_en]))
  )
  const rows = packages.data?.data ?? []

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Attach quiz packages"
      description={`Packages that another path for ${path.grade?.name_en ?? "this grade"} uses are locked, so students don't get the same step twice.`}
      // Keeps the order of attached packages and adds new ones at the end.
      onSubmit={() => onSave(selected)}
      isDirty={
        selected.length !== attached.length ||
        attached.some((p) => !selected.includes(p.id))
      }
      isPending={isPending}
      submitLabel="Save packages"
      error={error}
    >
      {packages.isLoading || siblings.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : packages.isError ? (
        <EmptyState variant="error" onAction={() => packages.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No quiz packages in this category"
          description="Add one on the Quiz packages page first."
        />
      ) : (
        <div className="space-y-1">
          {rows.map((pkg) => {
            const other = takenBy.get(pkg.id)
            return (
              <CheckRow
                key={pkg.id}
                checked={selected.includes(pkg.id)}
                disabled={!!other}
                onCheckedChange={(checked) =>
                  setSelected((ids) =>
                    checked
                      ? [...ids, pkg.id]
                      : ids.filter((id) => id !== pkg.id)
                  )
                }
              >
                <span className="block font-medium wrap-break-word">
                  {pkg.title}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {other ? `Used in ${other}` : factsOf(pkg)}
                </span>
              </CheckRow>
            )
          })}
        </div>
      )}
    </FormDialog>
  )
}
