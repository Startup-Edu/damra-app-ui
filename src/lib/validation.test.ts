import { expect, it } from "vitest"

import { numberError } from "./validation"

it("accepts whole numbers in range only", () => {
  for (const ok of ["0", "7", "100"])
    expect(numberError(ok, 0, 100)).toBe(undefined)
  for (const bad of ["", " ", "-1", "101", "1.5", "x"])
    expect(numberError(bad, 0, 100)).toBe("Enter a whole number from 0 to 100.")
  expect(numberError("0", 1)).toBe("Enter a whole number, 1 or more.")
})
