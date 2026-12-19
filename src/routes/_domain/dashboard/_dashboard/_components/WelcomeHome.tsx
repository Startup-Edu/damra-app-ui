import { LayoutGrid } from "lucide-react"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { EmptyState } from "@/components/ui/shared"
import { useAuthStore } from "@/store/useAuthStore"
import { visibleNavigation } from "@/components/layouts/navigation"
import { Shortcuts } from "./QuickActionsCard"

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
    <>
      <PageHeader
        title={`Welcome, ${user?.name || "there"}!`}
        description="Pick up where you left off."
      />
      <Card>
        {shortcuts.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="Nothing to open yet"
            description="Your account doesn't have access to any dashboard sections yet. Ask an administrator to assign a role."
          />
        ) : (
          <Shortcuts
            items={shortcuts.map((i) => ({
              title: i.name,
              href: i.href,
              icon: i.icon,
            }))}
          />
        )}
      </Card>
    </>
  )
}
