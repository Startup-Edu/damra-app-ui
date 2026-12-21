import { createFileRoute } from "@tanstack/react-router"
import { PageHeader } from "@/components/ui/page-header"
import { AppearanceCard } from "./_preferences/_components/AppearanceCard"
import { PreferencesPreview } from "./_preferences/_components/PreferencesPreview"

export const Route = createFileRoute("/_domain/dashboard/preferences")({
  component: PreferencesPage,
})

function PreferencesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 text-foreground">
      <PageHeader
        title="Preferences"
        description="Choose how the dashboard looks. Saved in this browser only."
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <AppearanceCard />
        <PreferencesPreview />
      </div>
    </div>
  )
}
