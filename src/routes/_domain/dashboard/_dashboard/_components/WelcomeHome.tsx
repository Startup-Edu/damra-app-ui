import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useAuthStore } from "@/store/useAuthStore"
import { visibleNavigation } from "@/components/layouts/navigation"

/**
 * Home for signed-in users without `read:dashboard` (e.g. teachers): a greeting
 * plus shortcuts to the pages their permissions allow.
 */
export function WelcomeHome() {
  const user = useAuthStore((s) => s.user)
  const shortcuts = visibleNavigation(user)
    .flatMap((g) => g.items)
    .filter((i) => i.href !== "/dashboard")

  return (
    <div className="flex flex-col gap-6 pb-8 text-foreground">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Welcome, {user?.name || "there"}!
          </CardTitle>
          <CardDescription>Pick up where you left off.</CardDescription>
        </CardHeader>
      </Card>

      {shortcuts.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Your account doesn't have access to any dashboard sections yet. Ask
            an administrator to assign a role.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <item.icon className="size-5" />
              </div>
              <span className="flex-1 text-sm font-semibold">{item.name}</span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
