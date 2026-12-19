import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { EmptyState, StatCard, StatGrid } from "@/components/ui/shared"

export function DashboardPage({ loading = false }: { loading?: boolean }) {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Good morning, Sokha"
        description="What happened on Damra in the last 7 days."
        className="mb-1"
      />
      {/* What needs someone comes first, with the way to deal with it. */}
      <Alert
        variant="warning"
        action={
          <Button variant="secondary" size="sm">
            Review
          </Button>
        }
      >
        12 student ID cards are waiting for review.
      </Alert>
      <StatGrid>
        <StatCard
          label="New players"
          value="1,204"
          hint="980 the week before"
          loading={loading}
        />
        <StatCard
          label="Contests"
          value="18"
          hint="3 live now"
          loading={loading}
        />
        <StatCard label="Coins paid out" value="42,500" loading={loading} />
        <StatCard
          label="Failed payouts"
          value="2"
          hint="Needs a look"
          tone="destructive"
          loading={loading}
        />
      </StatGrid>
      <Card>
        <CardHeader>
          <CardTitle>Players per day</CardTitle>
          <CardDescription>Players who finished a game</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Charts come from src/components/charts. */}
          <EmptyState
            title="No games in this period"
            description="Pick a longer period to see more."
          />
        </CardContent>
      </Card>
    </div>
  )
}
