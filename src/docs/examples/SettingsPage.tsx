import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Switch } from "@/components/ui/switch"

const SAVED = { winnerCoins: "100", runnerUpCoins: "50", bonus: true }

export function SettingsPage() {
  const [saved, setSaved] = useState(SAVED)
  const [draft, setDraft] = useState(SAVED)
  const set = (change: Partial<typeof draft>) =>
    setDraft((d) => ({ ...d, ...change }))

  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const coinError = (value: string) =>
    /^\d+$/.test(value) ? undefined : "Enter a whole number, 0 or more."
  const errors = {
    winnerCoins: coinError(draft.winnerCoins),
    runnerUpCoins: coinError(draft.runnerUpCoins),
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Rewards and rules for the whole platform."
      />
      {/* One card and one save button per topic. */}
      <Card className="max-w-2xl">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (errors.winnerCoins || errors.runnerUpCoins) return
            setSaved(draft)
            toast.success("Contest rewards saved")
          }}
          className="space-y-5"
        >
          <CardHeader>
            <CardTitle>Contest rewards</CardTitle>
            <CardDescription>
              Coins that players get when a contest ends.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <FieldGroup>
              <Field label="Winner" error={errors.winnerCoins}>
                <Input
                  inputMode="numeric"
                  value={draft.winnerCoins}
                  onChange={(e) => set({ winnerCoins: e.target.value })}
                />
              </Field>
              <Field label="Second place" error={errors.runnerUpCoins}>
                <Input
                  inputMode="numeric"
                  value={draft.runnerUpCoins}
                  onChange={(e) => set({ runnerUpCoins: e.target.value })}
                />
              </Field>
            </FieldGroup>
            <Field
              label="First contest bonus"
              hint="Doubles the reward of a player's first contest."
              orientation="horizontal"
            >
              <Switch
                checked={draft.bonus}
                onCheckedChange={(bonus) => set({ bonus })}
              />
            </Field>
          </CardContent>
          <CardFooter className="justify-end">
            {isDirty && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDraft(saved)}
              >
                Undo changes
              </Button>
            )}
            <Button type="submit" disabled={!isDirty}>
              Save
            </Button>
          </CardFooter>
        </form>
      </Card>
    </>
  )
}
