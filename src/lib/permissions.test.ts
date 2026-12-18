import { describe, expect, it } from "vitest"
import { can, canAll, canAny, isSuperRole } from "./permissions"
import { safeRedirectPath } from "./route-guards"
import { visibleNavigation } from "@/components/layouts/navigation"
import type { User } from "@/api/auth"

const user = (role: string, permissions: string[] = []): User => ({
  id: "u1",
  email: "u@x.com",
  name: "U",
  role,
  permissions,
})

describe("permissions", () => {
  it("gives ADMIN and SUPER_ADMIN every permission", () => {
    expect(can(user("ADMIN"), "delete:anything")).toBe(true)
    expect(can(user("super_admin"), "read:exams")).toBe(true)
    expect(isSuperRole(user("TEACHER"))).toBe(false)
  })

  it("treats singular and plural module names alike (mirrors the API)", () => {
    const teacher = user("TEACHER", ["read:category", "create:questions"])
    expect(can(teacher, "read:categories")).toBe(true)
    expect(can(teacher, "create:question")).toBe(true)
    expect(can(teacher, "delete:categories")).toBe(false)
  })

  it("denies everything without a user", () => {
    expect(can(null, "read:categories")).toBe(false)
    expect(canAll(undefined, ["read:categories"])).toBe(false)
  })

  it("canAll / canAny", () => {
    const t = user("TEACHER", ["read:grades"])
    expect(canAll(t, ["read:grades", "read:exams"])).toBe(false)
    expect(canAny(t, ["read:grades", "read:exams"])).toBe(true)
    expect(canAny(t, [])).toBe(true)
  })
})

describe("safeRedirectPath", () => {
  it("accepts in-app paths only", () => {
    expect(safeRedirectPath("/dashboard/category?page=2")).toBe(
      "/dashboard/category?page=2"
    )
    expect(safeRedirectPath("https://evil.example")).toBeUndefined()
    expect(safeRedirectPath("//evil.example/x")).toBeUndefined()
    expect(safeRedirectPath(42)).toBeUndefined()
  })
})

describe("visibleNavigation", () => {
  it("shows a user only the sections their permissions open", () => {
    const items = visibleNavigation(
      user("TEACHER", ["read:questions"])
    ).flatMap((g) => g.items.map((i) => i.href))
    expect(items).toEqual(["/dashboard", "/dashboard/question"])
  })

  it("hides admin-only system pages from non-admins", () => {
    const all = (u: User) =>
      visibleNavigation(u).flatMap((g) => g.items.map((i) => i.href))
    expect(all(user("TEACHER"))).not.toContain("/dashboard/check-health")
    expect(all(user("ADMIN"))).toContain("/dashboard/check-health")
  })
})
