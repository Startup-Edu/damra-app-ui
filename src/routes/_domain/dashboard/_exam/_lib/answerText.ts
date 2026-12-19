import { joinRichText } from "@/lib/rich-text"

/**
 * Text, for `RichText`, of a submitted answer or the correct answer of an exam
 * question, from the snake_case JSON the dashboard API returns.
 */
type Json = Record<string, unknown> | null | undefined
type Item = { id?: unknown; text_en?: unknown; text?: unknown }

const items = (content: Json, key: string): Item[] => {
  const v = content?.[key]
  return Array.isArray(v) ? (v as Item[]) : []
}
const label = (list: Item[], id: unknown) => {
  const found = list.find((i) => i.id === id)
  // Starter questions have one `text` for both languages.
  return String(found?.text_en || found?.text || (id ?? "?"))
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
        joinRichText(
          arr(
            kind === "answer"
              ? value.selected_option_ids
              : value.correct_option_ids
          ).map((id) => label(options, id)),
          ", "
        ) || "—"
      )
    case "ORDER": {
      const order = arr(
        kind === "answer" ? value.ordered_ids : value.correct_order
      )
      return (
        joinRichText(
          order.map((id) => label(items(content, "items"), id)),
          " → "
        ) || "—"
      )
    }
    case "MATCHING": {
      const left = items(
        content,
        content?.left_side ? "left_side" : "left_items"
      )
      const right = items(
        content,
        content?.right_side ? "right_side" : "right_items"
      )
      const pairs = arr(
        kind === "answer" ? value.pairs : value.correct_pairs
      ) as Array<Record<string, unknown>>
      return (
        joinRichText(
          pairs.map((p) =>
            joinRichText(
              [label(left, p.left_id), label(right, p.right_id)],
              " = "
            )
          ),
          "; "
        ) || "—"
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
