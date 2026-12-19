import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollBody } from "@/components/ui/scroll-body"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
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
        ) : (
          <div className="relative">
            {/* Stays mounted under the table so the card keeps its height. */}
            <div className={cn(table && "invisible")}>
              <TimeSeriesChart
                data={data}
                series={series}
                kind={kind}
                area={area}
                formatValue={formatValue}
                label={`${title}${first && last ? `, ${formatDay(first)} to ${formatDay(last)}` : ""}`}
              />
            </div>
            {table && (
              <ScrollBody className="absolute inset-0 border-y-0">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-card text-left text-muted-foreground shadow-[0_1px_0_var(--border)]">
                    <tr>
                      <th className="py-1.5 pr-2 font-medium">Day</th>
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
                        <td className="py-1 pr-2">{formatDay(d.day, true)}</td>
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
              </ScrollBody>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
