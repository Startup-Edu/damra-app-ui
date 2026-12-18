import { useMemo, useState } from "react"
import { AlertTriangle, Loader2, Plus, Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SearchableSelect } from "@/components/ui/shared"
import { ImageUpload } from "@/components/ui/image-upload"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { fromLocalInput, toLocalInput } from "@/lib/datetime"
import { isSuperRole } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import { useSaveContestMutation } from "../_hooks/useContests"
import type { ContestItem, ContestPayload } from "../_types/contest.types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  contest: ContestItem | null
}

interface Draft {
  title: string
  description: string
  categoryId: string
  gradeId: string
  schoolId: string
  questionsCount: string
  timeLimitMinutes: string
  maxParticipants: string
  entryFeeCoins: string
  prizes: Array<{ key: number; coins: string }>
  thumbnailUrl: string
  startDate: string
  endDate: string
}

let nextKey = 1
const tier = (coins = "") => ({ key: nextKey++, coins })

const EMPTY = (): Draft => ({
  title: "",
  description: "",
  categoryId: "",
  gradeId: "",
  schoolId: "",
  questionsCount: "10",
  timeLimitMinutes: "30",
  maxParticipants: "",
  entryFeeCoins: "0",
  prizes: [tier("100"), tier("50"), tier("25")],
  thumbnailUrl: "",
  startDate: "",
  endDate: "",
})

const fromContest = (c: ContestItem): Draft => ({
  title: c.title,
  description: c.description ?? "",
  categoryId: c.category_id ?? "",
  gradeId: c.grade_id ?? "",
  schoolId: c.school_id ?? "",
  questionsCount: String(c.questions_count),
  timeLimitMinutes: String(c.time_limit_minutes),
  maxParticipants: c.max_participants ? String(c.max_participants) : "",
  entryFeeCoins: String(c.entry_fee_coins),
  // Prize table is edited as an ordered list: row i pays rank i+1.
  prizes: [...c.prize_distribution]
    .sort((a, b) => a.rank - b.rank)
    .map((t) => tier(String(t.coins))),
  thumbnailUrl: c.thumbnail_url ?? "",
  startDate: toLocalInput(c.start_date),
  endDate: toLocalInput(c.end_date),
})

const int = (v: string) => (v.trim() === "" ? NaN : Number(v))

export function ContestDialog({ open, onOpenChange, contest }: Props) {
  const isAdmin = isSuperRole(useAuthStore((s) => s.user))
  const [d, setD] = useState<Draft>(EMPTY)
  const [error, setError] = useState("")
  const save = useSaveContestMutation()
  const busy = save.isPending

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

  useResetOnOpen(open, contest, () => {
    setD(contest ? fromContest(contest) : EMPTY())
    setError("")
  })

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setD((x) => ({ ...x, [k]: v }))
  const totalPrize = d.prizes.reduce((s, p) => s + (Number(p.coins) || 0), 0)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const startDate = fromLocalInput(d.startDate)
    const endDate = fromLocalInput(d.endDate)
    const nums = {
      questionsCount: int(d.questionsCount),
      timeLimitMinutes: int(d.timeLimitMinutes),
      entryFeeCoins: int(d.entryFeeCoins),
    }
    if (!d.title.trim()) return setError("Title is required.")
    if (!startDate || !endDate) return setError("Start and end are required.")
    if (endDate <= startDate) return setError("End must be after the start.")
    if (!Number.isInteger(nums.questionsCount) || nums.questionsCount < 1)
      return setError("Questions must be at least 1.")
    if (!Number.isInteger(nums.timeLimitMinutes) || nums.timeLimitMinutes < 1)
      return setError("Time limit must be at least 1 minute.")
    if (!Number.isInteger(nums.entryFeeCoins) || nums.entryFeeCoins < 0)
      return setError("Entry fee must be 0 or more.")
    const prizes = d.prizes.map((p, i) => ({
      rank: i + 1,
      coins: int(p.coins),
    }))
    if (prizes.some((p) => !Number.isInteger(p.coins) || p.coins < 1))
      return setError(
        "Every prize row needs at least 1 coin (remove empty rows)."
      )

    const payload: ContestPayload = {
      title: d.title.trim(),
      description: d.description.trim() || null,
      categoryId: d.categoryId || null,
      gradeId: d.gradeId || null,
      ...(isAdmin ? { schoolId: d.schoolId || null } : {}),
      questionsCount: nums.questionsCount,
      timeLimitMinutes: nums.timeLimitMinutes,
      maxParticipants: d.maxParticipants ? Number(d.maxParticipants) : null,
      entryFeeCoins: nums.entryFeeCoins,
      prizeDistribution: prizes,
      thumbnailUrl: d.thumbnailUrl || null,
      startDate,
      endDate,
    }
    save.mutate(
      { id: contest?.id, data: payload },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => setError(err.message),
      }
    )
  }

  const field = (
    id: string,
    label: string,
    child: React.ReactNode,
    hint?: string
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[11px] font-semibold">
        {label}
      </Label>
      {child}
      {hint && <p className="text-[9px] text-muted-foreground">{hint}</p>}
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-160">
        <DialogHeader className="shrink-0 space-y-1 border-b border-border px-6 py-4">
          <DialogTitle className="text-base font-bold">
            {contest ? "Edit contest" : "New contest"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Saved as a draft. Schedule it when ready — it goes live and ends
            automatically.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={submit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
          noValidate
        >
          <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-4">
            {field(
              "contest-title",
              "Title *",
              <Input
                id="contest-title"
                value={d.title}
                onChange={(e) => set("title", e.target.value)}
                disabled={busy}
              />
            )}
            {field(
              "contest-desc",
              "Description",
              <Textarea
                id="contest-desc"
                rows={2}
                value={d.description}
                onChange={(e) => set("description", e.target.value)}
                disabled={busy}
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {field(
                "contest-start",
                "Starts *",
                <Input
                  id="contest-start"
                  type="datetime-local"
                  value={d.startDate}
                  onChange={(e) => set("startDate", e.target.value)}
                  disabled={busy}
                />
              )}
              {field(
                "contest-end",
                "Ends *",
                <Input
                  id="contest-end"
                  type="datetime-local"
                  value={d.endDate}
                  onChange={(e) => set("endDate", e.target.value)}
                  disabled={busy}
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {field(
                "contest-category",
                "Question pool (category)",
                <SearchableSelect
                  id="contest-category"
                  options={categoryOptions}
                  value={d.categoryId}
                  onChange={(v) => set("categoryId", v)}
                  placeholder="Any category"
                  disabled={busy}
                  triggerClassName="w-full"
                />
              )}
              {field(
                "contest-grade",
                "Grade",
                <SearchableSelect
                  id="contest-grade"
                  options={gradeOptions}
                  value={d.gradeId}
                  onChange={(v) => set("gradeId", v)}
                  placeholder="All grades"
                  disabled={busy}
                  triggerClassName="w-full"
                />,
                "Only players of this grade see the contest."
              )}
            </div>

            {isAdmin ? (
              field(
                "contest-school",
                "School",
                <SchoolSelect
                  id="contest-school"
                  value={d.schoolId}
                  onChange={(id) => set("schoolId", id)}
                  selectedLabel={contest?.school?.name_en}
                  placeholder="All schools (public contest)"
                  disabled={busy}
                />
              )
            ) : (
              <p className="rounded-lg border border-border bg-muted/40 p-3 text-[11px] text-muted-foreground">
                This contest is for your school's students.
              </p>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {field(
                "contest-count",
                "Questions",
                <Input
                  id="contest-count"
                  type="number"
                  min={1}
                  value={d.questionsCount}
                  onChange={(e) => set("questionsCount", e.target.value)}
                  disabled={busy}
                />
              )}
              {field(
                "contest-minutes",
                "Minutes / attempt",
                <Input
                  id="contest-minutes"
                  type="number"
                  min={1}
                  value={d.timeLimitMinutes}
                  onChange={(e) => set("timeLimitMinutes", e.target.value)}
                  disabled={busy}
                />
              )}
              {field(
                "contest-fee",
                "Entry fee (coins)",
                <Input
                  id="contest-fee"
                  type="number"
                  min={0}
                  value={d.entryFeeCoins}
                  onChange={(e) => set("entryFeeCoins", e.target.value)}
                  disabled={busy}
                />
              )}
              {field(
                "contest-max",
                "Max players",
                <Input
                  id="contest-max"
                  type="number"
                  min={2}
                  placeholder="Unlimited"
                  value={d.maxParticipants}
                  onChange={(e) => set("maxParticipants", e.target.value)}
                  disabled={busy}
                />
              )}
            </div>

            <fieldset className="space-y-2 rounded-lg border border-border p-3">
              <legend className="px-1 text-[11px] font-semibold">
                Prizes (coins per rank)
              </legend>
              <ol className="space-y-2">
                {d.prizes.map((p, i) => (
                  <li key={p.key} className="flex items-center gap-2">
                    <span className="w-14 text-xs text-muted-foreground tabular-nums">
                      Rank {i + 1}
                    </span>
                    <Input
                      aria-label={`Coins for rank ${i + 1}`}
                      type="number"
                      min={1}
                      className="h-8 w-32"
                      value={p.coins}
                      onChange={(e) =>
                        set(
                          "prizes",
                          d.prizes.map((x) =>
                            x.key === p.key
                              ? { ...x, coins: e.target.value }
                              : x
                          )
                        )
                      }
                      disabled={busy}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`Remove rank ${i + 1}`}
                      onClick={() =>
                        set(
                          "prizes",
                          d.prizes.filter((x) => x.key !== p.key)
                        )
                      }
                      disabled={busy}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </li>
                ))}
              </ol>
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7"
                  onClick={() => set("prizes", [...d.prizes, tier()])}
                  disabled={busy || d.prizes.length >= 100}
                >
                  <Plus className="mr-1 size-3.5" /> Add rank
                </Button>
                <span className="text-xs text-muted-foreground tabular-nums">
                  Total {totalPrize.toLocaleString()} coins
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Tied players each get their shared rank's prize. Prizes are paid
                when an admin settles the contest.
              </p>
            </fieldset>

            <ImageUpload
              label="Thumbnail"
              value={d.thumbnailUrl}
              onChange={(url) => set("thumbnailUrl", url || "")}
              disabled={busy}
              aspectRatio="video"
              maxSizeMB={5}
              compression={{
                maxWidth: 1200,
                maxHeight: 675,
                quality: 0.85,
                format: "image/webp",
              }}
            />

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p className="text-xs font-medium">{error}</p>
              </div>
            )}
          </div>
          <DialogFooter className="flex shrink-0 items-center justify-end gap-2 border-t border-border bg-muted/20 px-6 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              {contest ? "Save changes" : "Create draft"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
