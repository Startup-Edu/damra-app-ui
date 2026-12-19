import { describe, expect, it } from "vitest"

import {
  fromEditor,
  joinRichText,
  isHtml,
  parseRichText,
  plainText,
  toEditorHtml,
} from "./rich-text"

const text = (value: string, marks?: unknown[]) => ({
  type: "text",
  text: value,
  marks,
})
const doc = (...content: object[]) => ({ type: "doc", content })
const paragraph = (...content: object[]) => ({ type: "paragraph", content })

describe("reading", () => {
  it("leaves plain text alone", () => {
    for (const plain of ["2 < 5 & 5 > 2", "if a <b then c>d", "២ + ២"]) {
      expect(isHtml(plain)).toBe(false)
      expect(parseRichText(plain)).toEqual([plain])
    }
  })

  it("reads what the old editor saved", () => {
    expect(
      plainText("<p>What&nbsp;is <strong>2</strong>&nbsp;&lt;&nbsp;3?</p>")
    ).toBe("What is 2 < 3?")
    expect(plainText("<p>H<sub>2</sub>O</p><p>is water</p>")).toBe(
      "H2O is water"
    )
  })

  it("finds formulas in plain text and in HTML", () => {
    expect(parseRichText("Is \\(x > 1\\)?")).toEqual([
      "Is ",
      { formula: "x > 1" },
      "?",
    ])
    expect(parseRichText("<p>\\(x &gt; 1\\)</p>")).toEqual([
      { tag: "p", children: [{ formula: "x > 1" }] },
    ])
  })

  it("never lets unknown tags or attributes through", () => {
    const nodes = parseRichText(
      `<p onclick="x()">a<img src=x onerror="x()"><script>x()</script></p></li>b`
    )
    expect(nodes).toEqual([{ tag: "p", children: ["a", "x()"] }, "b"])
  })
})

describe("saving", () => {
  it("keeps unformatted text plain", () => {
    expect(
      fromEditor(
        doc(
          paragraph(
            text("Is\u00a05 < 6 or "),
            { type: "formula", attrs: { latex: "x^2" } },
            text("? ")
          )
        ),
        ""
      )
    ).toBe("Is 5 < 6 or \\(x^2\\)?")
    expect(fromEditor(doc({ type: "paragraph" }), "<p></p>")).toBe("")
  })

  it("saves HTML when the text is formatted or looks like HTML", () => {
    expect(
      fromEditor(
        doc(paragraph(text("a", [{ type: "bold" }])), { type: "paragraph" }),
        '<p><strong>a</strong>&nbsp;<span data-formula="b">\\(b\\)</span></p><p></p>'
      )
    ).toBe("<p><strong>a</strong> \\(b\\)</p>")
    const typed = "<p>write &lt;p&gt; here</p>"
    expect(fromEditor(doc(paragraph(text("write <p> here"))), typed)).toBe(
      typed
    )
    expect(plainText(typed)).toBe("write <p> here")
  })

  it("opens formulas as formulas, quotes included", () => {
    expect(toEditorHtml('a < \\(\\text{"b"}\\)')).toBe(
      '<p>a &lt; <span data-formula="\\text{&quot;b&quot;}"></span></p>'
    )
  })

  it("joins plain and formatted answers without mixing them up", () => {
    expect(joinRichText(["x < 5", "b"], ", ")).toBe("x < 5, b")
    expect(
      plainText(joinRichText(["a <b> c", "<p>H<sub>2</sub></p>"], " > "))
    ).toBe("a c > H2")
    expect(joinRichText(["x < 5", "<p>b</p>"], ", ")).toBe("x &lt; 5, <p>b</p>")
  })
})
