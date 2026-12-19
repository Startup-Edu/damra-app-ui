import type { User } from "@/api/auth"

/**
 * Client-side mirror of the API's permission check (`requirePermissions` in
 * damra-app-api/src/middlewares/auth.middleware.ts). The API is the real gate;
 * this only decides what the UI shows.
 *
 * - ADMIN / SUPER_ADMIN have every permission.
 * - Permission strings are `action:module`; singular and plural module names
 *   are interchangeable (`read:category` == `read:categories`).
 */
const SUPER_ROLES = new Set(["ADMIN", "SUPER_ADMIN", "SUPERADMIN"])

export function isSuperRole(
  user: Pick<User, "role"> | null | undefined
): boolean {
  return !!user && SUPER_ROLES.has((user.role || "").toUpperCase())
}

function variants(permission: string): string[] {
  const [action, module] = permission.split(":")
  if (!module) return [permission]
  const plural = module.endsWith("s")
    ? module
    : module.endsWith("y")
      ? `${module.slice(0, -1)}ies`
      : `${module}s`
  const singular = module.endsWith("ies")
    ? `${module.slice(0, -3)}y`
    : module.endsWith("s")
      ? module.slice(0, -1)
      : module
  return [permission, `${action}:${plural}`, `${action}:${singular}`]
}

export function can(
  user: Pick<User, "role" | "permissions"> | null | undefined,
  permission: string
): boolean {
  if (!user) return false
  if (isSuperRole(user)) return true
  const owned = user.permissions ?? []
  return variants(permission).some((p) => owned.includes(p))
}

export function canAll(
  user: Pick<User, "role" | "permissions"> | null | undefined,
  permissions: string[]
): boolean {
  return permissions.every((p) => can(user, p))
}

export function canAny(
  user: Pick<User, "role" | "permissions"> | null | undefined,
  permissions: string[]
): boolean {
  return permissions.length === 0 || permissions.some((p) => can(user, p))
}
