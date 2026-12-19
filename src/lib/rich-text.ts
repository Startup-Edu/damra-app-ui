/**
 * Question text as the API stores it, in one of two forms:
 * - plain text, whenever nothing is formatted;
 * - otherwise HTML limited to the tags below.
 * In both, a formula is LaTeX between \( and \). It stays part of the text, so
 * the API's search and duplicate check see it too.
 *
 * The student app has its own copy: damra-play/src/lib/rich-text.ts.
 */

const TAGS = {
  p: "p",
  br: "br",
  strong: "strong",
  b: "strong",
  em: "em",
  i: "em",
  u: "u",
  s: "s",
  strike: "s",
  del: "s",
  sub: "sub",
  sup: "sup",
  ol: "ol",
  ul: "ul",
  li: "li",
} as const

export type RichTag = (typeof TAGS)[keyof typeof TAGS]
export type RichNode =
  | string
  | { formula: string }
  | { tag: RichTag; children: RichNode[] }

// Known tags and entities only, so "x < 5" and "a <b" stay plain text.
const HTML = new RegExp(
  `</?(?:${Object.keys(TAGS).join("|")}|span|div|a|h[1-6])(?:\\s+[\\w-]+=(?:"[^"]*"|'[^']*'))*\\s*/?>|&(?:#\\d+|[a-z]+);`,
  "i"
)
const FORMULA = /\\\((.+?)\\\)/gs
const ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
}

export const isHtml = (text: string) => HTML.test(text)

const decode = (text: string) =>
  text
    .replace(/&(?:#(\d+)|([a-z]+));/gi, (entity, code, name) =>
      code
        ? String.fromCodePoint(Math.min(Number(code), 0x10ffff))
        : (ENTITIES[name.toLowerCase()] ?? entity)
    )
    .replaceAll("\u00a0", " ")

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

/** Odd parts of the split are formulas. */
const withFormulas = (text: string): RichNode[] =>
  text
    .split(FORMULA)
    .map((part, i) => (i % 2 ? { formula: part } : part))
    .filter((part) => part !== "")

/** Unknown tags are dropped and nothing is ever run, so any text is safe. */
export function parseRichText(text: string): RichNode[] {
  if (!isHtml(text)) return withFormulas(text)

  const root: RichNode[] = []
  const open: { tag: RichTag; children: RichNode[] }[] = []
  for (const part of text.split(/(<[^>]*>)/)) {
    const children = open.at(-1)?.children ?? root
    const match = /^<(\/?)([a-z0-9]+)/i.exec(part)
    if (!match) {
      children.push(...withFormulas(decode(part)))
      continue
    }
    const tag = (TAGS as Record<string, RichTag | undefined>)[
      match[2].toLowerCase()
    ]
    if (!tag) continue
    if (match[1]) {
      const at = open.findLastIndex((node) => node.tag === tag)
      if (at >= 0) open.length = at
    } else {
      const node = { tag, children: [] }
      children.push(node)
      if (tag !== "br") open.push(node)
    }
  }
  return root
}

/** Text only, with formulas as LaTeX: for names, labels and searching. */
export function plainText(text: string | null | undefined): string {
  const read = (nodes: RichNode[]): string =>
    nodes
      .map((node) => {
        if (typeof node === "string") return node
        if ("formula" in node) return node.formula
        const inner = read(node.children)
        return ["p", "li", "br"].includes(node.tag) ? `${inner} ` : inner
      })
      .join("")
  return read(parseRichText(text ?? ""))
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Puts several texts in one, such as the answers of a question. If any is HTML
 * the others are escaped, so "x < 5" stays "x < 5".
 */
export const joinRichText = (texts: string[], separator: string) =>
  texts.some(isHtml)
    ? texts
        .map((text) => (isHtml(text) ? text : escape(text)))
        .join(escape(separator))
    : texts.join(separator)

/** Stored text → what the editor opens. */
export const toEditorHtml = (text: string) =>
  (isHtml(text)
    ? text.replaceAll("&nbsp;", " ")
    : `<p>${escape(text).replaceAll("\n", "<br>")}</p>`
  ).replace(
    FORMULA,
    (_, latex: string) =>
      `<span data-formula="${latex.replaceAll('"', "&quot;")}"></span>`
  )

interface EditorNode {
  type?: string
  text?: string
  attrs?: Record<string, unknown>
  marks?: unknown[]
  content?: EditorNode[]
}

/** What the editor holds → stored text: "" when empty, plain when it can be. */
export function fromEditor(doc: EditorNode, html: string): string {
  const [block, ...more] = doc.content ?? []
  const inline = block?.content ?? []
  const isPlain =
    !more.length &&
    block?.type === "paragraph" &&
    inline.every(
      (node) =>
        node.type === "formula" || (node.type === "text" && !node.marks?.length)
    )
  if (isPlain) {
    const plain = inline
      .map((node) => node.text ?? `\\(${node.attrs?.latex}\\)`)
      .join("")
      .replaceAll("\u00a0", " ")
      .trim()
    // Someone typed "<b>" as text: only HTML can say that.
    if (!isHtml(plain)) return plain
  }
  return html
    .replace(/<span data-formula="[^"]*">(.*?)<\/span>/gs, "$1")
    .replaceAll("&nbsp;", " ")
    .replace(/(?:<p>\s*<\/p>)+$/, "")
    .trim()
}
