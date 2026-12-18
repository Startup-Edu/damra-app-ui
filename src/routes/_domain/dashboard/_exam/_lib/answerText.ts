/**
 * Human-readable text for a submitted answer or the correct answer of an exam
 * question, from the snake_case JSON the dashboard API returns.
 */
type Json = Record<string, unknown> | null | undefined
type Item = { id?: unknown; text_en?: unknown }

const items = (content: Json, key: string): Item[] => {
  const v = content?.[key]
  return Array.isArray(v) ? (v as Item[]) : []
}
const label = (list: Item[], id: unknown) => {
  const found = list.find((i) => i.id === id)
  return typeof found?.text_en === "string" && found.text_en
    ? found.text_en
    : String(id ?? "?")
}
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

export function describeAnswer(
  type: string,
  content: Json,
  value: Json,
  kind: "answer" | "correct"
): string {
  if (!value) return "—"
  const options = items(content, "options")
  switch (type) {
    case "TRUE_FALSE": {
      const v = kind === "answer" ? value.answer : value.correct_answer
      return v === true ? "True" : v === false ? "False" : "—"
    }
    case "MCQ":
      return label(
        options,
        kind === "answer" ? value.selected_option_id : value.correct_option_id
      )
    case "MULTI_SELECT":
      return (
        arr(
          kind === "answer"
            ? value.selected_option_ids
            : value.correct_option_ids
        )
          .map((id) => label(options, id))
          .join(", ") || "—"
      )
    case "ORDER": {
      const order = arr(
        kind === "answer" ? value.ordered_ids : value.correct_order
      )
      return (
        order.map((id) => label(items(content, "items"), id)).join(" → ") || "—"
      )
    }
    case "MATCHING": {
      const left = items(content, "left_side")
      const right = items(content, "right_side")
      const pairs = arr(
        kind === "answer" ? value.pairs : value.correct_pairs
      ) as Array<Record<string, unknown>>
      return (
        pairs
          .map((p) => `${label(left, p.left_id)} = ${label(right, p.right_id)}`)
          .join("; ") || "—"
      )
    }
    case "FILL_BLANK": {
      if (kind === "answer") {
        const blanks = arr(value.blanks) as Array<Record<string, unknown>>
        return blanks.map((b) => String(b.value ?? "")).join(" | ") || "—"
      }
      const blanks = arr(value.correct_blanks) as Array<Record<string, unknown>>
      return (
        blanks.map((b) => arr(b.accepted_answers).join(" / ")).join(" | ") ||
        "—"
      )
    }
    default:
      return JSON.stringify(value)
  }
}
