import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { newId } from "../../_lib/answers"
import type { AnswerProps } from "./AnswerFields"
import { RemoveButton, replace, without } from "./ItemFields"

export function BlanksAnswer({
  answers: { blanks },
  onChange,
  invalid,
}: AnswerProps) {
  return (
    <>
      <ol className="space-y-5">
        {blanks.map((blank, i) => (
          <li key={blank.id} className="flex gap-3">
            <div className="min-w-0 flex-1 space-y-3">
              <Field
                label={
                  blanks.length > 1 ? `Blank ${i + 1}` : "Accepted answers"
                }
                hint="One per line. Any of them counts as correct."
              >
                <Textarea
                  rows={2}
                  value={blank.accepted}
                  aria-invalid={
                    (invalid && !blank.accepted.trim()) || undefined
                  }
                  onChange={(e) =>
                    onChange({
                      blanks: replace(blanks, {
                        ...blank,
                        accepted: e.target.value,
                      }),
                    })
                  }
                />
              </Field>
              <label className="flex w-fit cursor-pointer items-center gap-3 text-sm">
                <Checkbox
                  checked={blank.isCaseSensitive}
                  onCheckedChange={(checked) =>
                    onChange({
                      blanks: replace(blanks, {
                        ...blank,
                        isCaseSensitive: checked === true,
                      }),
                    })
                  }
                />
                Capital letters must match
              </label>
            </div>
            {blanks.length > 1 && (
              <RemoveButton
                label={`Blank ${i + 1}`}
                onClick={() => onChange({ blanks: without(blanks, blank.id) })}
              />
            )}
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() =>
          onChange({
            blanks: [
              ...blanks,
              { id: newId("blank"), accepted: "", isCaseSensitive: false },
            ],
          })
        }
      >
        <Plus /> Add blank
      </Button>
    </>
  )
}
