import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RichText } from "@/components/ui/rich-text"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { isBlankText, newItem } from "../../_lib/answers"
import { letter } from "../../_lib/labels"
import type { AnswerProps } from "./AnswerFields"
import { ItemFields, RemoveButton, replace, without } from "./ItemFields"

export function MatchingAnswer({
  answers: { left, right, matches },
  onChange,
  invalid,
}: AnswerProps) {
  const addPair = () => {
    const [l, r] = [newItem("left"), newItem("right")]
    onChange({
      left: [...left, l],
      right: [...right, r],
      matches: { ...matches, [l.id]: r.id },
    })
  }
  const removeRight = (id: string) =>
    onChange({
      right: without(right, id),
      matches: Object.fromEntries(
        Object.entries(matches).filter(([, rightId]) => rightId !== id)
      ),
    })

  return (
    <>
      <h4 className="text-sm font-medium">Left side</h4>
      <ol className="space-y-5 sm:space-y-3">
        {left.map((item, i) => {
          const label = `Left ${i + 1}`
          const match = right.some((r) => r.id === matches[item.id])
            ? matches[item.id]
            : ""
          return (
            <li key={item.id} className="flex gap-3">
              <Marker>{i + 1}</Marker>
              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
                <ItemFields
                  label={label}
                  item={item}
                  invalid={invalid}
                  onChange={(next) => onChange({ left: replace(left, next) })}
                />
                <Select
                  value={match}
                  onValueChange={(id) =>
                    onChange({ matches: { ...matches, [item.id]: id } })
                  }
                >
                  <SelectTrigger
                    aria-label={`${label} matches`}
                    aria-invalid={(invalid && !match) || undefined}
                    className="sm:w-44"
                  >
                    <SelectValue placeholder="Matches…" />
                  </SelectTrigger>
                  <SelectContent>
                    {right.map((r, j) => (
                      <SelectItem key={r.id} value={r.id}>
                        {letter(j)}.{" "}
                        {isBlankText(r.en) ? (
                          "(empty)"
                        ) : (
                          <RichText inline text={r.en} />
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <RemoveButton
                label={label}
                disabled={left.length === 1}
                onClick={() => onChange({ left: without(left, item.id) })}
              />
            </li>
          )
        })}
      </ol>

      <h4 className="pt-2 text-sm font-medium">Right side</h4>
      <ol className="space-y-5 sm:space-y-3">
        {right.map((item, i) => {
          const label = `Right ${letter(i)}`
          return (
            <li key={item.id} className="flex gap-3">
              <Marker>{letter(i)}</Marker>
              <ItemFields
                label={label}
                item={item}
                invalid={invalid}
                onChange={(next) => onChange({ right: replace(right, next) })}
              />
              <RemoveButton
                label={label}
                disabled={right.length === 1}
                onClick={() => removeRight(item.id)}
              />
            </li>
          )
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={addPair}>
          <Plus /> Add pair
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange({ right: [...right, newItem("right")] })}
        >
          <Plus /> Add an extra right item
        </Button>
      </div>
    </>
  )
}

function Marker({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="flex h-9 w-4 shrink-0 items-center justify-center text-sm font-medium text-muted-foreground pointer-coarse:h-11"
    >
      {children}
    </span>
  )
}
