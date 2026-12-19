import { describe, expect, it } from "vitest"
import { describeAnswer } from "./answerText"

const options = {
  options: [
    { id: "a", text_en: "Paris" },
    { id: "b", text_en: "Rome" },
  ],
}

describe("describeAnswer", () => {
  it("true/false", () => {
    expect(describeAnswer("TRUE_FALSE", {}, { answer: false }, "answer")).toBe(
      "False"
    )
    expect(
      describeAnswer("TRUE_FALSE", {}, { correct_answer: true }, "correct")
    ).toBe("True")
  })

  it("MCQ and multi-select use option text", () => {
    expect(
      describeAnswer("MCQ", options, { selected_option_id: "b" }, "answer")
    ).toBe("Rome")
    expect(
      describeAnswer("MCQ", options, { correct_option_id: "a" }, "correct")
    ).toBe("Paris")
    expect(
      describeAnswer(
        "MULTI_SELECT",
        options,
        { correct_option_ids: ["a", "b"] },
        "correct"
      )
    ).toBe("Paris, Rome")
  })

  it("matching, order and fill-blank", () => {
    const content = {
      left_side: [{ id: "l1", text_en: "Cat" }],
      right_side: [{ id: "r1", text_en: "Meow" }],
      items: [
        { id: "i1", text_en: "One" },
        { id: "i2", text_en: "Two" },
      ],
    }
    expect(
      describeAnswer(
        "MATCHING",
        content,
        { pairs: [{ left_id: "l1", right_id: "r1" }] },
        "answer"
      )
    ).toBe("Cat = Meow")
    expect(
      describeAnswer(
        "ORDER",
        content,
        { correct_order: ["i2", "i1"] },
        "correct"
      )
    ).toBe("Two → One")
    expect(
      describeAnswer(
        "FILL_BLANK",
        {},
        { blanks: [{ id: "b", value: "H2O" }] },
        "answer"
      )
    ).toBe("H2O")
    expect(
      describeAnswer(
        "FILL_BLANK",
        {},
        { correct_blanks: [{ id: "b", accepted_answers: ["H2O", "water"] }] },
        "correct"
      )
    ).toBe("H2O / water")
  })

  it("missing answer and unknown ids degrade gracefully", () => {
    expect(describeAnswer("MCQ", options, null, "answer")).toBe("—")
    expect(
      describeAnswer("MCQ", options, { selected_option_id: "zzz" }, "answer")
    ).toBe("zzz")
  })
})
