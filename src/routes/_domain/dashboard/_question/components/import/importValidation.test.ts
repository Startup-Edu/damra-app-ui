import { describe, expect, it } from "vitest"

import { parseAndValidateImportPayload } from "./importValidation.util"
import { SAMPLE_IMPORT_TEMPLATE } from "./sampleTemplate.data"

const parse = (file: unknown, grade = "", category = "") =>
  parseAndValidateImportPayload(
    typeof file === "string" ? file : JSON.stringify(file),
    grade,
    category,
    "HARD",
    10,
    ""
  )
const first = SAMPLE_IMPORT_TEMPLATE[0]

describe("question import", () => {
  it("accepts every question of the example file", () => {
    const { validCount, invalidCount } = parse(SAMPLE_IMPORT_TEMPLATE, "g", "c")
    expect([validCount, invalidCount]).toEqual([
      SAMPLE_IMPORT_TEMPLATE.length,
      0,
    ])
  })

  it("uses the grade and category picked, else the ones in the file", () => {
    const own = { ...first, grade_id: "g2", category_id: "c2" }
    const ids = (r: ReturnType<typeof parse>) => {
      const { gradeId, categoryId } = r.parsedItems[0].processedPayload!
      return [gradeId, categoryId]
    }
    expect(ids(parse([own], "g", "c"))).toEqual(["g", "c"])
    expect(ids(parse([own]))).toEqual(["g2", "c2"])
    expect(parse([first]).invalidCount).toBe(1)
  })

  it("marks repeats and broken files", () => {
    expect(parse([first, first], "g", "c").duplicateCount).toBe(1)
    expect(parse("{ nope").invalidCount).toBe(1)
  })
})
