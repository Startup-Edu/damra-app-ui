import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioItem } from "@/components/ui/radio-group"
import { newItem } from "../../_lib/answers"
import { letter } from "../../_lib/labels"
import type { AnswerProps } from "./AnswerFields"
import { ItemFields, RemoveButton, replace, without } from "./ItemFields"

/** MCQ: one correct answer. `several`: MULTI_SELECT. */
export function OptionsAnswer({
  answers: { options, correctIds },
  onChange,
  invalid,
  several = false,
}: AnswerProps & { several?: boolean }) {
  const noneMarked = invalid && !options.some((o) => correctIds.includes(o.id))
  const rows = options.map((option, i) => {
    const label = `Answer ${letter(i)}`
    return (
      <div
        key={option.id}
        role="group"
        aria-label={label}
        className="flex gap-3"
      >
        <div className="flex h-9 items-center gap-2 pointer-coarse:h-11">
          {several ? (
            <Checkbox
              aria-label={`${label} is correct`}
              aria-invalid={noneMarked || undefined}
              checked={correctIds.includes(option.id)}
              onCheckedChange={(checked) =>
                onChange({
                  correctIds: checked
                    ? [...correctIds, option.id]
                    : correctIds.filter((id) => id !== option.id),
                })
              }
            />
          ) : (
            <RadioItem value={option.id} aria-label={`${label} is correct`} />
          )}
          <span
            aria-hidden
            className="w-4 text-center text-sm font-medium text-muted-foreground"
          >
            {letter(i)}
          </span>
        </div>
        <ItemFields
          label={label}
          item={option}
          invalid={invalid}
          onChange={(item) => onChange({ options: replace(options, item) })}
        />
        <RemoveButton
          label={label}
          disabled={options.length <= 2}
          onClick={() =>
            onChange({
              options: without(options, option.id),
              correctIds: correctIds.filter((id) => id !== option.id),
            })
          }
        />
      </div>
    )
  })

  return (
    <>
      {several ? (
        <div className="space-y-3">{rows}</div>
      ) : (
        <RadioGroup
          aria-label="Correct answer"
          aria-invalid={noneMarked || undefined}
          value={correctIds[0] ?? ""}
          onValueChange={(id) => onChange({ correctIds: [id] })}
          className="space-y-3"
        >
          {rows}
        </RadioGroup>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange({ options: [...options, newItem("opt")] })}
      >
        <Plus /> Add answer
      </Button>
    </>
  )
}
