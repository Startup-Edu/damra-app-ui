import { redirect } from "@tanstack/react-router"
import { ensureSession } from "@/store/useAuthStore"
import { canAll, isSuperRole } from "@/lib/permissions"

type GuardCtx = { location: { href: string } }

/** Only same-app paths are allowed as a post-login target (no open redirect). */
export function safeRedirectPath(value: unknown): string | undefined {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//")
    ? value
    : undefined
}

/** `beforeLoad` for the signed-in area: sends anonymous users to the login page. */
export async function requireSession({ location }: GuardCtx) {
  const user = await ensureSession()
  if (!user) {
    throw redirect({ to: "/auth/login", search: { redirect: location.href } })
  }
  return user
}

/**
 * `beforeLoad` for a page that needs permissions, e.g.
 *   beforeLoad: requirePermission('read:categories')
 * Mirrors the API guard so users don't land on pages that only return 403s.
 */
export function requirePermission(...permissions: string[]) {
  return async (ctx: GuardCtx) => {
    const user = await requireSession(ctx)
    if (!canAll(user, permissions)) {
      throw redirect({ to: "/dashboard/forbidden" })
    }
  }
}

/** `beforeLoad` for system pages reserved to ADMIN-level roles. */
export async function requireSuperRole(ctx: GuardCtx) {
  const user = await requireSession(ctx)
  if (!isSuperRole(user)) throw redirect({ to: "/dashboard/forbidden" })
}

/** `beforeLoad` for guest-only pages (login, register…). */
export async function redirectIfAuthenticated() {
  const user = await ensureSession()
  if (user) throw redirect({ to: "/dashboard" })
}
