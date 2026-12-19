import { useState } from "react"
import { AlertTriangle, Loader2, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateTime } from "@/lib/datetime"
import { useOnChange } from "@/hooks/use-on-change"
import {
  useRewardSettingsQuery,
  useSaveRewardSettingsMutation,
} from "../_hooks/useSettings"
import { parseDraft, toDraft, type Draft } from "../_lib/rewardDraft"

function CoinField({
  id,
  label,
  hint,
  value,
  onChange,
  disabled,
}: {
  id: string
  label: string
  hint: string
  value: string
  onChange: (v: string) => void
  disabled: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ""))}
        disabled={disabled}
        className="max-w-40"
      />
      <p className="text-[11px] text-muted-foreground">{hint}</p>
    </div>
  )
}

export function RewardSettingsForm({ canEdit }: { canEdit: boolean }) {
  const { data, isLoading, isError, refetch } = useRewardSettingsQuery()
  const save = useSaveRewardSettingsMutation()
  const s = data?.data
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState("")

  // Load (and reload after save) from the server copy.
  useOnChange([s?.updated_at, s?.is_default, !!s], () => {
    if (s) setDraft(toDraft(s.value))
  })

  if (isLoading || (!draft && !isError)) return <Skeleton className="h-96" />
  if (isError || !s || !draft) {
    return (
      <Card>
        <CardContent className="flex items-center justify-between py-4 text-sm">
          Couldn't load reward settings.
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const disabled = !canEdit || save.isPending
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch })
  const parsed = parseDraft(draft)
  const dirty =
    "value" in parsed &&
    JSON.stringify(parsed.value) !== JSON.stringify(s.value)
  const weekTotal =
    "value" in parsed
      ? parsed.value.daily_reward_schedule.reduce((a, b) => a + b, 0)
      : null

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if ("error" in parsed) return setError(parsed.error)
    setError("")
    save.mutate(parsed.value, { onError: (err) => setError(err.message) })
  }

  return (
    <form onSubmit={submit}>
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Coin rewards</CardTitle>
          <CardDescription className="text-xs">
            {s.is_default
              ? "Using the built-in defaults."
              : `Last changed ${formatDateTime(s.updated_at)}${s.updated_by ? ` by ${s.updated_by.name ?? s.updated_by.id}` : ""}.`}{" "}
            Changes apply to new rewards only and are recorded in the audit log.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold">
              Daily login streak
            </legend>
            <p className="text-[11px] text-muted-foreground">
              Coins for each day of a 7-day streak; it restarts at day 1 after
              day 7 or a missed day.
              {weekTotal !== null &&
                ` A full week pays ${weekTotal.toLocaleString()} coins.`}
            </p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {draft.schedule.map((v, i) => (
                <div key={i} className="space-y-1">
                  <Label
                    htmlFor={`day-${i + 1}`}
                    className="text-[11px] text-muted-foreground"
                  >
                    Day {i + 1}
                  </Label>
                  <Input
                    id={`day-${i + 1}`}
                    inputMode="numeric"
                    value={v}
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...draft.schedule]
                      next[i] = e.target.value.replace(/[^\d]/g, "")
                      set({ schedule: next })
                    }}
                  />
                </div>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-3">
            <CoinField
              id="welcome"
              label="Welcome bonus"
              hint="Once, when a player's wallet is created."
              value={draft.welcome}
              onChange={(v) => set({ welcome: v })}
              disabled={disabled}
            />
            <CoinField
              id="exam"
              label="Exam completion"
              hint="When a player finishes an exam."
              value={draft.exam}
              onChange={(v) => set({ exam: v })}
              disabled={disabled}
            />
            <CoinField
              id="journey"
              label="Journey level"
              hint="The first time a player clears a level."
              value={draft.journey}
              onChange={(v) => set({ journey: v })}
              disabled={disabled}
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            XP comes from each question's own XP value, set in the question
            editor. 0 turns a reward off.
          </p>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs font-medium">{error}</p>
            </div>
          )}

          {canEdit ? (
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={disabled || !dirty}>
                {save.isPending && <Loader2 className="size-4 animate-spin" />}
                Save changes
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => setDraft(toDraft(s.defaults))}
              >
                <RotateCcw className="size-4" /> Use defaults
              </Button>
              {dirty && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={disabled}
                  onClick={() => setDraft(toDraft(s.value))}
                >
                  Discard
                </Button>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              You can view these settings but not change them.
            </p>
          )}
        </CardContent>
      </Card>
    </form>
  )
}
