import { useMemo } from "react"
import { CircleAlert, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog, SearchableSelect } from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { isSuperRole } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import { useSaveContestMutation } from "../_hooks/useContests"
import {
  CONTEST_FEE_MAX,
  CONTEST_FEE_MIN,
  CONTEST_MAX_PLAYERS_MAX,
  CONTEST_MAX_PLAYERS_MIN,
  CONTEST_MINUTES_MAX,
  CONTEST_MINUTES_MIN,
  CONTEST_PRIZES_MAX,
  CONTEST_PRIZE_COINS_MAX,
  CONTEST_PRIZE_COINS_MIN,
  CONTEST_QUESTIONS_MAX,
  CONTEST_QUESTIONS_MIN,
  CONTEST_TITLE_MAX,
  nextPrizeKey,
  prizeCoinsError,
  toContestDraft,
  toContestPayload,
  validateContestDraft,
} from "../_lib/contestDraft"
import type { ContestItem } from "../_types/contest.types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  contest: ContestItem | null
}

export function ContestDialog({ open, onOpenChange, contest }: Props) {
  const isAdmin = isSuperRole(useAuthStore((s) => s.user))
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, contest, toContestDraft(contest), validateContestDraft)
  const save = useSaveContestMutation()

  const { data: cats } = useCategoriesQuery(1, 100, "", false, open)
  const { data: grades } = useGradesQuery(1, 100, "", open)
  const categoryOptions = useMemo(
    () =>
      (cats?.data ?? []).map((c) => ({
        value: c.id,
        label: c.name_en,
        description: c.name_kh,
      })),
    [cats]
  )
  const gradeOptions = useMemo(
    () =>
      (grades?.data ?? []).map((g) => ({
        value: g.id,
        label: g.name_en,
        description: g.name_kh,
      })),
    [grades]
  )

  const totalPrize = draft.prizes.reduce(
    (sum, p) => sum + (Number(p.coins) || 0),
    0
  )

  const handleSubmit = () => {
    if (!check()) return
    save.mutate(
      { id: contest?.id, data: toContestPayload(draft, isAdmin) },
      { onSuccess: () => onOpenChange(false), onError }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={contest ? "Edit contest" : "New contest"}
      description="Saved as a draft. Schedule it when ready — it goes live and ends automatically."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={save.isPending}
      submitLabel={contest ? "Save changes" : "Create draft"}
      error={serverError}
    >
      <Field label="Title" required error={errors.title}>
        <Input
          maxLength={CONTEST_TITLE_MAX}
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </Field>

      <Field label="Description" error={errors.description}>
        <Textarea
          rows={2}
          value={draft.description}
          onChange={(e) => set({ description: e.target.value })}
        />
      </Field>

      <FieldGroup>
        <Field label="Starts" required error={errors.startDate}>
          <Input
            type="datetime-local"
            value={draft.startDate}
            onChange={(e) => set({ startDate: e.target.value })}
          />
        </Field>
        <Field label="Ends" required error={errors.endDate}>
          <Input
            type="datetime-local"
            value={draft.endDate}
            onChange={(e) => set({ endDate: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <FieldGroup>
        <Field label="Question pool (category)" error={errors.categoryId}>
          <SearchableSelect
            options={categoryOptions}
            value={draft.categoryId}
            onChange={(categoryId) => set({ categoryId })}
            placeholder="Any category"
          />
        </Field>
        <Field
          label="Grade"
          hint="Only players of this grade see the contest."
          error={errors.gradeId}
        >
          <SearchableSelect
            options={gradeOptions}
            value={draft.gradeId}
            onChange={(gradeId) => set({ gradeId })}
            placeholder="All grades"
          />
        </Field>
      </FieldGroup>

      {isAdmin ? (
        <Field label="School" error={errors.schoolId}>
          <SchoolSelect
            value={draft.schoolId}
            onChange={(schoolId) => set({ schoolId })}
            selectedLabel={contest?.school?.name_en}
            placeholder="All schools (public contest)"
          />
        </Field>
      ) : (
        <p className="text-sm text-muted-foreground">
          This contest is for your school's students.
        </p>
      )}

      <FieldGroup>
        <Field label="Questions" required error={errors.questionsCount}>
          <Input
            type="number"
            min={CONTEST_QUESTIONS_MIN}
            max={CONTEST_QUESTIONS_MAX}
            inputMode="numeric"
            value={draft.questionsCount}
            onChange={(e) => set({ questionsCount: e.target.value })}
          />
        </Field>
        <Field
          label="Minutes per attempt"
          required
          error={errors.timeLimitMinutes}
        >
          <Input
            type="number"
            min={CONTEST_MINUTES_MIN}
            max={CONTEST_MINUTES_MAX}
            inputMode="numeric"
            value={draft.timeLimitMinutes}
            onChange={(e) => set({ timeLimitMinutes: e.target.value })}
          />
        </Field>
        <Field label="Entry fee (coins)" required error={errors.entryFeeCoins}>
          <Input
            type="number"
            min={CONTEST_FEE_MIN}
            max={CONTEST_FEE_MAX}
            inputMode="numeric"
            value={draft.entryFeeCoins}
            onChange={(e) => set({ entryFeeCoins: e.target.value })}
          />
        </Field>
        <Field label="Max players" error={errors.maxParticipants}>
          <Input
            type="number"
            min={CONTEST_MAX_PLAYERS_MIN}
            max={CONTEST_MAX_PLAYERS_MAX}
            inputMode="numeric"
            placeholder="Unlimited"
            value={draft.maxParticipants}
            onChange={(e) => set({ maxParticipants: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <FieldSet
        legend="Prizes (coins per rank)"
        description="Tied players each get their shared rank's prize. Prizes are paid when an admin settles the contest."
      >
        <ol className="space-y-2">
          {draft.prizes.map((p, i) => {
            const rowError = errors.prizes ? prizeCoinsError(p.coins) : undefined
            return (
              <li key={p.key} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-sm text-muted-foreground tabular-nums">
                    Rank {i + 1}
                  </span>
                  <Input
                    aria-label={`Coins for rank ${i + 1}`}
                    aria-invalid={rowError ? true : undefined}
                    type="number"
                    min={CONTEST_PRIZE_COINS_MIN}
                    max={CONTEST_PRIZE_COINS_MAX}
                    inputMode="numeric"
                    className="w-36"
                    value={p.coins}
                    onChange={(e) =>
                      set({
                        prizes: draft.prizes.map((x) =>
                          x.key === p.key ? { ...x, coins: e.target.value } : x
                        ),
                      })
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove rank ${i + 1}`}
                    onClick={() =>
                      set({
                        prizes: draft.prizes.filter((x) => x.key !== p.key),
                      })
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
                {rowError && (
                  <p
                    role="alert"
                    className="ml-18 flex items-start gap-1.5 text-xs text-destructive"
                  >
                    <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                    {rowError}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
        {errors.prizes && draft.prizes.length > CONTEST_PRIZES_MAX && (
          <p
            role="alert"
            className="flex items-start gap-1.5 text-xs text-destructive"
          >
            <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            {errors.prizes}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              set({
                prizes: [
                  ...draft.prizes,
                  { key: nextPrizeKey(draft.prizes), coins: "" },
                ],
              })
            }
            disabled={draft.prizes.length >= CONTEST_PRIZES_MAX}
          >
            <Plus /> Add rank
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums">
            Total {totalPrize.toLocaleString()} coins
          </span>
        </div>
      </FieldSet>

      <ImageUpload
        label="Thumbnail"
        value={draft.thumbnailUrl}
        onChange={(url) => set({ thumbnailUrl: url || "" })}
        disabled={save.isPending}
        maxSizeMB={5}
        compression={{
          maxWidth: 1200,
          maxHeight: 675,
          quality: 0.85,
          format: "image/webp",
        }}
      />
    </FormDialog>
  )
}
