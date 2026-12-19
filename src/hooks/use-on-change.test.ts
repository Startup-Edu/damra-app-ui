import { describe, expect, it, vi } from "vitest"
import { renderHook } from "@testing-library/react"
import { useState } from "react"
import { useLastValue, useOnChange, useResetOnOpen } from "./use-on-change"

describe("useOnChange", () => {
  it("runs on mount and again only when a dep changes", () => {
    const fn = vi.fn()
    const { rerender } = renderHook(({ v }) => useOnChange([v], fn), {
      initialProps: { v: 1 },
    })
    expect(fn).toHaveBeenCalledTimes(1)
    rerender({ v: 1 })
    expect(fn).toHaveBeenCalledTimes(1)
    rerender({ v: 2 })
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it("lets the callback set local state without an extra commit of stale values", () => {
    const { result, rerender } = renderHook(
      ({ name }) => {
        const [draft, setDraft] = useState("")
        useOnChange([name], () => setDraft(name))
        return draft
      },
      { initialProps: { name: "Math" } }
    )
    expect(result.current).toBe("Math")
    rerender({ name: "Physics" })
    expect(result.current).toBe("Physics")
  })
})

describe("useResetOnOpen", () => {
  it("resets when the dialog opens or its record changes, not while closed", () => {
    const reset = vi.fn()
    const a = { id: "a" }
    const b = { id: "b" }
    const { rerender } = renderHook(
      ({ open, item }) => useResetOnOpen(open, item, reset),
      {
        initialProps: { open: false, item: a as object | null },
      }
    )
    expect(reset).not.toHaveBeenCalled()

    rerender({ open: true, item: a })
    expect(reset).toHaveBeenCalledTimes(1)

    rerender({ open: true, item: a })
    expect(reset).toHaveBeenCalledTimes(1)

    rerender({ open: true, item: b })
    expect(reset).toHaveBeenCalledTimes(2)

    rerender({ open: false, item: b })
    rerender({ open: true, item: b })
    expect(reset).toHaveBeenCalledTimes(3)
  })
})

describe("useLastValue", () => {
  it("keeps the last record while its sheet closes, then shows the next one", () => {
    const { result, rerender } = renderHook(({ id }) => useLastValue(id), {
      initialProps: { id: null as string | null },
    })
    expect(result.current).toBeNull()
    rerender({ id: "a" })
    expect(result.current).toBe("a")
    rerender({ id: null })
    expect(result.current).toBe("a")
    rerender({ id: "b" })
    expect(result.current).toBe("b")
  })
})
