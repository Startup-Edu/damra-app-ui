/** Clean y-axis ticks (0 … niceMax) with ~4 steps of 1/2/2.5/5 × 10^k. */
export function niceTicks(
  maxValue: number,
  target = 4
): { ticks: number[]; max: number } {
  if (!(maxValue > 0)) return { ticks: [0, 1], max: 1 }
  const raw = maxValue / target
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag
  const stepClean = step < 1 ? 1 : step
  const max = Math.ceil(maxValue / stepClean) * stepClean
  const ticks: number[] = []
  for (let t = 0; t <= max + 1e-9; t += stepClean)
    ticks.push(Math.round(t * 100) / 100)
  return { ticks, max }
}

const short = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})
const long = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

/** "2026-11-15" → "15 Nov" (or "Sun, 15 Nov 2026"). Calendar days, so no zone shift. */
export function formatDay(day: string, withWeekday = false): string {
  const d = new Date(`${day}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return day
  return (withWeekday ? long : short).format(d)
}
