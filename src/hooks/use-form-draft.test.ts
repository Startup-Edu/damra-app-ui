import { act, renderHook } from "@testing-library/react"
import { expect, it } from "vitest"

import { ApiError } from "@/api/client"
import { useFormDraft } from "./use-form-draft"

const setup = () =>
  renderHook(
    ({ open, name }) =>
      useFormDraft(open, name, { nameEn: name }, (d) => ({
        nameEn: d.nameEn ? undefined : "Enter a name.",
      })),
    { initialProps: { open: true, name: "Old" } }
  )

it("blocks an invalid draft and clears the error on change", () => {
  const { result } = setup()
  expect(result.current.isDirty).toBe(false)
  act(() => result.current.set({ nameEn: "" }))
  expect(result.current.isDirty).toBe(true)

  let passed = true
  act(() => void (passed = result.current.check()))
  expect(passed).toBe(false)
  expect(result.current.errors.nameEn).toBe("Enter a name.")

  act(() => result.current.set({ nameEn: "New" }))
  expect(result.current.errors.nameEn).toBeUndefined()
  act(() => void (passed = result.current.check()))
  expect(passed).toBe(true)
})

it("puts a server message under its field, or above the form", () => {
  const { result } = setup()
  act(() =>
    result.current.onError(
      new ApiError("Taken", 400, {
        details: [{ path: "name_en", message: "Taken" }],
      })
    )
  )
  expect(result.current.errors.nameEn).toBe("Taken")
  expect(result.current.serverError).toBe("")

  act(() => result.current.onError(new ApiError("Duplicate slug", 409, null)))
  expect(result.current.serverError).toBe("Duplicate slug")
})

it("starts over when it opens for another record", () => {
  const { result, rerender } = setup()
  act(() => result.current.set({ nameEn: "Unsaved" }))
  rerender({ open: false, name: "Old" })
  rerender({ open: true, name: "Other" })
  expect(result.current.draft.nameEn).toBe("Other")
  expect(result.current.isDirty).toBe(false)
})
