import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { formatDay, niceTicks } from "./scale"

export interface ChartSeries {
  key: string
  label: string
  /** A CSS color, normally a `var(--viz-n)` role token. */
  color: string
}

export type ChartRow = { day: string } & Record<string, number | string>

interface Props {
  data: ChartRow[]
  series: ChartSeries[]
  kind?: "line" | "bar"
  /** Line charts: wash the first series' area at ~10% opacity. */
  area?: boolean
  height?: number
  formatValue?: (n: number) => string
  /** Accessible name, e.g. "Daily active players, 1–30 Nov". */
  label: string
  className?: string
}

const M = { top: 10, right: 12, bottom: 24, left: 44 }
const BAR_MAX = 24
const fmtDefault = (n: number) => n.toLocaleString()
const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})

/**
 * Dependency-free SVG time series (dataviz mark specs): 2px lines, ≤24px columns
 * with 4px rounded data-ends, hairline grid, crosshair + one tooltip listing every
 * series, legend for ≥2 series. Arrow keys move the crosshair; values are also
 * reachable through the parent card's table view.
 */
export function TimeSeriesChart({
  data,
  series,
  kind = "line",
  area = false,
  height = 220,
  formatValue = fmtDefault,
  label,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [active, setActive] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.round(entry.contentRect.width)))
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const n = data.length
  const innerW = width - M.left - M.right
  const innerH = height - M.top - M.bottom
  const values = (key: string) => data.map((d) => Number(d[key] ?? 0))

  const { ticks, max } = useMemo(() => {
    const top = Math.max(
      0,
      ...series.flatMap((s) => data.map((d) => Number(d[s.key] ?? 0)))
    )
    return niceTicks(top)
  }, [data, series])

  const y = (v: number) => M.top + innerH - (max > 0 ? (v / max) * innerH : 0)
  const band = n > 0 ? innerW / n : innerW
  const xLine = (i: number) =>
    M.left + (n > 1 ? (i * innerW) / (n - 1) : innerW / 2)
  const xCenter = (i: number) =>
    kind === "bar" ? M.left + band * (i + 0.5) : xLine(i)

  // ~6 x labels regardless of range length.
  const every = Math.max(1, Math.ceil(n / 6))
  const xTicks = data
    .map((d, i) => ({ i, day: d.day }))
    .filter(({ i }) => i % every === 0 || i === n - 1)
  const fmtTick = (v: number) =>
    max >= 10_000 ? compact.format(v) : v.toLocaleString()

  const linePath = (key: string) =>
    values(key)
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"}${xLine(i).toFixed(1)},${y(v).toFixed(1)}`
      )
      .join("")
  const areaPath = (key: string) =>
    n > 0
      ? `${linePath(key)}L${xLine(n - 1).toFixed(1)},${y(0)}L${xLine(0).toFixed(1)},${y(0)}Z`
      : ""

  const groupW = Math.min(
    BAR_MAX * series.length + 2 * (series.length - 1),
    band * 0.72
  )
  const barW = Math.max(1, (groupW - 2 * (series.length - 1)) / series.length)
  const barPath = (cx: number, top: number) => {
    const h = y(0) - top
    if (h <= 0) return ""
    const r = Math.min(4, barW / 2, h)
    const x0 = cx - barW / 2
    const x1 = cx + barW / 2
    return `M${x0},${y(0)}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x1 - r}Q${x1},${top} ${x1},${top + r}V${y(0)}Z`
  }

  const indexAt = (clientX: number, rect: DOMRect) => {
    const px = ((clientX - rect.left) / rect.width) * width - M.left
    const i =
      kind === "bar"
        ? Math.floor(px / band)
        : Math.round(n > 1 ? (px / innerW) * (n - 1) : 0)
    return Math.min(n - 1, Math.max(0, i))
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (!n) return
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault()
      const step = e.key === "ArrowRight" ? 1 : -1
      setActive((a) =>
        Math.min(n - 1, Math.max(0, (a ?? (step > 0 ? -1 : n)) + step))
      )
    } else if (e.key === "Home") setActive(0)
    else if (e.key === "End") setActive(n - 1)
    else if (e.key === "Escape") setActive(null)
  }

  const tipLeft = active !== null ? (xCenter(active) / width) * 100 : 0
  const row = active !== null ? data[active] : null

  return (
    <div className={cn("space-y-2", className)}>
      {series.length > 1 && (
        <ul
          className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground"
          aria-label="Legend"
        >
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-block h-0.5 w-3.5 rounded-full"
                style={{ background: s.color }}
              />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div ref={wrapRef} className="relative">
        <svg
          role="img"
          aria-label={label}
          tabIndex={0}
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height={height}
          className="block touch-pan-y overflow-visible rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          onPointerMove={(e) =>
            n &&
            setActive(
              indexAt(e.clientX, e.currentTarget.getBoundingClientRect())
            )
          }
          onPointerLeave={() => setActive(null)}
        >
          {/* grid + y ticks */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={M.left}
                x2={width - M.right}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? "var(--viz-axis)" : "var(--viz-grid)"}
                strokeWidth={1}
              />
              <text
                x={M.left - 6}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                fontSize={10}
                fill="var(--viz-muted)"
                className="tabular-nums"
              >
                {fmtTick(t)}
              </text>
            </g>
          ))}
          {xTicks.map(({ i, day }) => (
            <text
              key={day}
              x={xCenter(i)}
              y={height - 6}
              textAnchor={
                n > 1 && i === n - 1 && kind === "line"
                  ? "end"
                  : i === 0 && kind === "line" && n > 1
                    ? "start"
                    : "middle"
              }
              fontSize={10}
              fill="var(--viz-muted)"
            >
              {formatDay(day)}
            </text>
          ))}

          {kind === "bar"
            ? series.map((s, si) =>
                values(s.key).map((v, i) => {
                  const cx =
                    M.left +
                    band * (i + 0.5) -
                    groupW / 2 +
                    barW / 2 +
                    si * (barW + 2)
                  return (
                    <path
                      key={`${s.key}-${i}`}
                      d={barPath(cx, y(v))}
                      fill={s.color}
                      opacity={active === null || active === i ? 1 : 0.45}
                    />
                  )
                })
              )
            : series.map((s, si) => (
                <g key={s.key}>
                  {area && si === 0 && (
                    <path d={areaPath(s.key)} fill={s.color} opacity={0.1} />
                  )}
                  <path
                    d={linePath(s.key)}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </g>
              ))}

          {active !== null && (
            <g pointerEvents="none">
              {kind === "line" && (
                <>
                  <line
                    x1={xCenter(active)}
                    x2={xCenter(active)}
                    y1={M.top}
                    y2={y(0)}
                    stroke="var(--viz-axis)"
                    strokeWidth={1}
                  />
                  {series.map((s) => (
                    <circle
                      key={s.key}
                      cx={xCenter(active)}
                      cy={y(Number(data[active][s.key] ?? 0))}
                      r={4}
                      fill={s.color}
                      stroke="var(--card)"
                      strokeWidth={2}
                    />
                  ))}
                </>
              )}
            </g>
          )}
        </svg>

        {row && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 min-w-32 -translate-x-1/2 rounded-md border bg-popover px-2.5 py-1.5 text-[11px] text-popover-foreground shadow-md"
            style={{ left: `clamp(70px, ${tipLeft}%, calc(100% - 70px))` }}
          >
            <div className="mb-1 font-medium">{formatDay(row.day, true)}</div>
            {series.map((s) => (
              <div key={s.key} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="inline-block h-0.5 w-3 rounded-full"
                  style={{ background: s.color }}
                />
                <strong className="tabular-nums">
                  {formatValue(Number(row[s.key] ?? 0))}
                </strong>
                <span className="text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
