import { Link } from "@tanstack/react-router"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useBattleStatsQuery } from "../_hooks/useBattles"

/** Compact battles summary for the admin home (last 30 days). */
export function BattleActivityCard() {
  const { data, isLoading } = useBattleStatsQuery(30)
  const s = data?.data
  const items = s
    ? [
        { label: "Battles", value: s.total.toLocaleString() },
        { label: "Completed", value: s.by_status.completed.toLocaleString() },
        {
          label: "Abandonment",
          value: s.abandonment_rate === null ? "—" : `${s.abandonment_rate}%`,
        },
        { label: "Coins wagered", value: s.coins_wagered.toLocaleString() },
      ]
    : []
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>Battles · last 30 days</CardTitle>
        <Link
          to="/dashboard/battles"
          className="text-sm text-primary-text hover:underline"
        >
          Open battles
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading || !s ? (
          <Skeleton className="h-14 w-full" />
        ) : (
          <div className="space-y-3">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((i) => (
                <div key={i.label}>
                  <dt className="text-muted-foreground">{i.label}</dt>
                  <dd className="text-lg font-semibold tabular-nums">
                    {i.value}
                  </dd>
                </div>
              ))}
            </dl>
            {s.stale_rooms > 0 && (
              <p>
                {s.stale_rooms} room{s.stale_rooms > 1 ? "s have" : " has"} been
                stuck for over 30 minutes.{" "}
                <Link
                  to="/dashboard/battles"
                  search={{ stale: true }}
                  className="font-medium underline"
                >
                  Review
                </Link>
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
