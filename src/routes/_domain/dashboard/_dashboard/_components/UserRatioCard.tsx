import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface UserRatioCardProps {
  total: number
  active: number
  inactive: number
  isLoading?: boolean
}

export function UserRatioCard({
  total,
  active,
  inactive,
  isLoading = false,
}: UserRatioCardProps) {
  const activePercent = total > 0 ? Math.round((active / total) * 100) : 0
  const rows = [
    {
      label: "Active accounts",
      count: active,
      percent: activePercent,
      colour: "bg-primary",
    },
    {
      label: "Inactive accounts",
      count: inactive,
      percent: total > 0 ? 100 - activePercent : 0,
      colour: "bg-input",
    },
  ]

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>User engagement & activity ratio</CardTitle>
        <CardDescription>
          Distribution of active authenticated accounts versus dormant or
          inactive accounts
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-24" />
        ) : (
          <>
            {/* The numbers are in the list below. */}
            <div
              aria-hidden
              className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
            >
              {rows.map(
                ({ label, percent, colour }) =>
                  percent > 0 && (
                    <div
                      key={label}
                      style={{ width: `${percent}%` }}
                      className={colour}
                    />
                  )
              )}
            </div>
            <dl className="mt-4 space-y-2">
              {rows.map(({ label, count, percent, colour }) => (
                <div key={label} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={`size-2 shrink-0 rounded-full ${colour}`}
                  />
                  <dt className="flex-1 text-muted-foreground">{label}</dt>
                  <dd className="tabular-nums">
                    <span className="font-medium">
                      {count.toLocaleString()}
                    </span>{" "}
                    <span className="text-muted-foreground">({percent}%)</span>
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  )
}
