import { describe, expect, it } from "vitest"
import { ApiError } from "./client"
import { apiErrorCode } from "./auth"
import { isStrongPassword, passwordChecks } from "@/lib/password"

describe("apiErrorCode", () => {
  it("reads error[0].code from an API error body", () => {
    const err = new ApiError("Waiting", 403, {
      error: [{ code: "APPROVAL_PENDING", message: "Waiting" }],
    })
    expect(apiErrorCode(err)).toBe("APPROVAL_PENDING")
  })

  it("is undefined for string errors, other shapes and non-API errors", () => {
    expect(
      apiErrorCode(new ApiError("x", 401, { error: "Unauthenticated" }))
    ).toBeUndefined()
    expect(apiErrorCode(new ApiError("x", 0, null))).toBeUndefined()
    expect(apiErrorCode(new Error("x"))).toBeUndefined()
  })
})

describe("password policy (mirrors the API)", () => {
  it("requires length, both cases, a digit and a symbol", () => {
    expect(isStrongPassword("Teach#1234")).toBe(true)
    expect(isStrongPassword("teach#1234")).toBe(false)
    expect(isStrongPassword("Teach1234")).toBe(false)
    expect(passwordChecks("Ab#1")).toMatchObject({
      length: false,
      uppercase: true,
      special: true,
    })
  })
})
