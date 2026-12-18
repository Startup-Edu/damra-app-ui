import { describe, expect, it } from "vitest"
import { diffSnapshots, flatten, showValue } from "./jsonDiff"

describe("jsonDiff", () => {
  it("flattens nested objects to dot paths and keeps arrays as leaves", () => {
    expect(flatten({ a: 1, b: { c: "x", d: [1, 2] }, e: {} })).toEqual({
      a: 1,
      "b.c": "x",
      "b.d": [1, 2],
      e: {},
    })
    expect(flatten(null)).toEqual({})
    expect(flatten(5)).toEqual({ "(value)": 5 })
  })

  it("classifies changes and lists them before unchanged fields", () => {
    const rows = diffSnapshots(
      { name: "Old", status: "DRAFT", tags: ["a"], gone: true },
      { name: "Old", status: "LIVE", tags: ["a", "b"], added: 3 }
    )
    expect(rows.map((r) => [r.path, r.kind])).toEqual([
      ["status", "changed"],
      ["tags", "changed"],
      ["added", "added"],
      ["gone", "removed"],
      ["name", "same"],
    ])
  })

  it("treats a missing before-snapshot as all added (inserts)", () => {
    expect(diffSnapshots(null, { id: "X" })).toEqual([
      { path: "id", kind: "added", before: undefined, after: "X" },
    ])
  })

  it("shows values compactly", () => {
    expect(showValue(null)).toBe("null")
    expect(showValue("hi")).toBe("hi")
    expect(showValue({ a: 1 })).toBe('{"a":1}')
    expect(showValue(undefined)).toBe("")
  })
})
