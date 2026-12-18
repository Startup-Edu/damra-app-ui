import { createFileRoute } from "@tanstack/react-router"
import { requireSuperRole } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { PageHeader } from "@/components/ui/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RewardSettingsForm } from "./_components/RewardSettingsForm"
import { ApiTokensPanel } from "./_components/ApiTokensPanel"

type Tab = "rewards" | "api-tokens"

export const Route = createFileRoute("/_domain/dashboard/_settings/settings")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => ({
    tab: s.tab === "api-tokens" ? "api-tokens" : undefined,
  }),
  // Both backends are ADMIN-only; per-tab permissions decide what can be changed.
  beforeLoad: requireSuperRole,
  component: SettingsPage,
})

function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  const tab: Tab = Route.useSearch().tab ?? "rewards"
  const navigate = Route.useNavigate()

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Settings"
        description="App-wide configuration for administrators."
      />
      <Tabs
        value={tab}
        onValueChange={(v) =>
          navigate({
            search: { tab: v === "api-tokens" ? "api-tokens" : undefined },
            replace: true,
          })
        }
      >
        <TabsList>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="api-tokens">API tokens</TabsTrigger>
        </TabsList>
        <TabsContent value="rewards" className="mt-4">
          <RewardSettingsForm canEdit={can(user, "update:settings")} />
        </TabsContent>
        <TabsContent value="api-tokens" className="mt-4">
          <ApiTokensPanel
            canCreate={can(user, "create:apitokens")}
            canRotate={can(user, "update:apitokens")}
            canDelete={can(user, "delete:apitokens")}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
