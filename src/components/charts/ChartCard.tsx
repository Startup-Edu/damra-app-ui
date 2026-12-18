import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  TimeSeriesChart,
  type ChartRow,
  type ChartSeries,
} from "./TimeSeriesChart"
import { formatDay } from "./scale"

interface Props {
  title: string
  description?: React.ReactNode
  data: ChartRow[] | undefined
  series: ChartSeries[]
  kind?: "line" | "bar"
  area?: boolean
  isLoading?: boolean
  formatValue?: (n: number) => string
}

/** Chart with a Chart/Table switch — the table is the accessible, exact-value view. */
export function ChartCard({
  title,
  description,
  data,
  series,
  kind,
  area,
  isLoading,
  formatValue = (n) => n.toLocaleString(),
}: Props) {
  const [table, setTable] = useState(false)
  const first = data?.[0]?.day
  const last = data?.[data.length - 1]?.day
  return (
    <Card className="gap-3">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="text-sm">{title}</CardTitle>
          {description && (
            <CardDescription className="text-xs">{description}</CardDescription>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 shrink-0 text-xs"
          aria-pressed={table}
          onClick={() => setTable((t) => !t)}
        >
          {table ? "Chart" : "Table"}
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading || !data ? (
          <Skeleton className="h-55" />
        ) : table ? (
          <div className="max-h-65 overflow-auto rounded-md border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-card text-left text-muted-foreground shadow-[0_1px_0_var(--border)]">
                <tr>
                  <th className="px-2 py-1.5 font-medium">Day</th>
                  {series.map((s) => (
                    <th
                      key={s.key}
                      className="px-2 py-1.5 text-right font-medium"
                    >
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map((d) => (
                  <tr key={d.day}>
                    <td className="px-2 py-1">{formatDay(d.day, true)}</td>
                    {series.map((s) => (
                      <td
                        key={s.key}
                        className="px-2 py-1 text-right tabular-nums"
                      >
                        {formatValue(Number(d[s.key] ?? 0))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <TimeSeriesChart
            data={data}
            series={series}
            kind={kind}
            area={area}
            formatValue={formatValue}
            label={`${title}${first && last ? `, ${formatDay(first)} to ${formatDay(last)}` : ""}`}
          />
        )}
      </CardContent>
    </Card>
  )
}
