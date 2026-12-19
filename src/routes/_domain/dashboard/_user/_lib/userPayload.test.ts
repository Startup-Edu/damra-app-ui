import { describe, expect, it } from "vitest"
import { buildCreateUserPayload, buildUpdateUserPayload } from "./userPayload"

const values = {
  email: " admin@damra.test ",
  name: " Admin ",
  password: "Passw0rd!",
  roleId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
  isActive: true,
}

describe("user payloads", () => {
  it("sends the single roleId the admin users API expects on create", () => {
    const payload = buildCreateUserPayload(values)
    expect(payload).toEqual({
      email: "admin@damra.test",
      name: "Admin",
      password: "Passw0rd!",
      roleId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
      isActive: true,
    })
    expect("roleIds" in payload).toBe(false)
  })

  it("sends the single roleId on update (edit used the same broken shape)", () => {
    const payload = buildUpdateUserPayload(values)
    expect(payload).toEqual({
      email: "admin@damra.test",
      name: "Admin",
      roleId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
      isActive: true,
    })
    expect("roleIds" in payload).toBe(false)
  })
})
