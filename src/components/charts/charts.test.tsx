import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { formatDay, niceTicks } from "./scale"
import { TimeSeriesChart } from "./TimeSeriesChart"
import { ChartCard } from "./ChartCard"
import {
  lastDays,
  percentChange,
} from "@/routes/_domain/dashboard/_report/_hooks/useReports"

const data = [
  { day: "2026-11-13", a: 4, b: 1 },
  { day: "2026-11-14", a: 10, b: 3 },
  { day: "2026-11-15", a: 7, b: 7 },
]
const series = [
  { key: "a", label: "Started", color: "var(--viz-1)" },
  { key: "b", label: "Completed", color: "var(--viz-2)" },
]

describe("scale", () => {
  it("produces clean ticks that cover the max", () => {
    expect(niceTicks(10)).toEqual({ ticks: [0, 2.5, 5, 7.5, 10], max: 10 })
    expect(niceTicks(0)).toEqual({ ticks: [0, 1], max: 1 })
    const big = niceTicks(12_345)
    expect(big.max).toBeGreaterThanOrEqual(12_345)
    expect(big.ticks.every((t) => Number.isInteger(t))).toBe(true)
    expect(niceTicks(3).ticks.every((t) => Number.isInteger(t))).toBe(true)
  })

  it("formats calendar days without shifting zones", () => {
    expect(formatDay("2026-11-01")).toBe("1 Nov")
    expect(formatDay("2026-11-15", true)).toMatch(/Sun.*15 Nov 2026/)
  })
})

describe("report helpers", () => {
  it("builds inclusive ranges and percent changes", () => {
    const r = lastDays(7, new Date("2026-11-15T20:00:00Z")) // already 16 Nov in Phnom Penh
    expect(r).toEqual({ from: "2026-11-10", to: "2026-11-16" })
    expect(percentChange(15, 10)).toBe(50)
    expect(percentChange(0, 0)).toBe(0)
    expect(percentChange(5, 0)).toBeNull()
  })
})

describe("TimeSeriesChart", () => {
  it("shows a legend for two series and a keyboard-driven tooltip with every series", () => {
    render(<TimeSeriesChart data={data} series={series} label="Quizzes" />)
    expect(screen.getByLabelText("Legend").textContent).toContain("Completed")
    const svg = screen.getByRole("img", { name: "Quizzes" })
    fireEvent.keyDown(svg, { key: "End" })
    const tip = screen.getByRole("status")
    expect(tip.textContent).toContain("15 Nov 2026")
    expect(tip.textContent).toContain("7Started")
    fireEvent.keyDown(svg, { key: "ArrowLeft" })
    expect(screen.getByRole("status").textContent).toContain("10Started")
    fireEvent.keyDown(svg, { key: "Escape" })
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("has no legend for a single series and draws one bar per day", () => {
    const { container } = render(
      <TimeSeriesChart
        data={data}
        series={[series[0]]}
        kind="bar"
        label="New"
      />
    )
    expect(screen.queryByLabelText("Legend")).toBeNull()
    expect(
      container.querySelectorAll('path[fill="var(--viz-1)"]')
    ).toHaveLength(3)
  })
})

describe("ChartCard", () => {
  it("switches to an exact-value table", () => {
    render(<ChartCard title="Quizzes" data={data} series={series} />)
    fireEvent.click(screen.getByRole("button", { name: "Table" }))
    const rows = screen.getAllByRole("row")
    expect(rows).toHaveLength(4)
    expect(rows[2].textContent).toContain("10")
  })
})
