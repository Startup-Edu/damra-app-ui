import { useState } from "react"

import { fieldErrors } from "@/api/client"
import { useResetOnOpen } from "@/hooks/use-on-change"

export type FormErrors<T> = Partial<Record<keyof T, string>>

/**
 * State of a create / edit `FormDialog`: the draft, one error per field, and
 * what the server said. Starts over whenever the dialog opens.
 *
 * Name the draft's keys like the API's (camelCase), so its messages land under
 * the right field. `initial` must be plain data.
 */
export function useFormDraft<T extends object>(
  open: boolean,
  /** The record being edited, or null for a new one. */
  source: unknown,
  initial: T,
  validate: (draft: T) => FormErrors<T>
) {
  const [draft, setDraft] = useState(initial)
  const [errors, setErrors] = useState<FormErrors<T>>({})
  const [serverError, setServerError] = useState("")

  useResetOnOpen(open, source, () => {
    setDraft(initial)
    setErrors({})
    setServerError("")
  })

  return {
    draft,
    errors,
    /** For FormDialog's `error`: a refusal that isn't about one field. */
    serverError,
    isDirty: JSON.stringify(draft) !== JSON.stringify(initial),
    /** Changes fields and clears their errors. */
    set: (change: Partial<T>) => {
      setDraft((d) => ({ ...d, ...change }))
      setErrors((e) => {
        const rest = { ...e }
        for (const key in change) delete rest[key]
        return rest
      })
    },
    /** Shows what is wrong; true when the draft can be sent. */
    check: () => {
      const found = validate(draft)
      setErrors(found)
      setServerError("")
      return Object.values(found).every((message) => !message)
    },
    /** `onError` of the save mutation. */
    onError: (error: Error) => {
      const fields = fieldErrors(error)
      if (Object.keys(fields).some((key) => key in draft))
        setErrors(fields as FormErrors<T>)
      else setServerError(error.message || "Couldn't save. Try again.")
    },
  }
}
