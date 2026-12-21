import { expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { AppearanceCard } from "./AppearanceCard"

it("selects a font and a corner style and remembers both in this browser", () => {
  render(<AppearanceCard />)
  const radio = (name: string) => screen.getByRole("radio", { name })
  const saved = () =>
    JSON.parse(localStorage.getItem("damra-preferences") ?? "{}").state
  expect(radio("Inter Khmer").getAttribute("aria-checked")).toBe("true")
  expect(radio("Default").getAttribute("aria-checked")).toBe("true")

  fireEvent.click(radio("Google Sans"))
  expect(radio("Google Sans").getAttribute("aria-checked")).toBe("true")
  expect(saved()).toMatchObject({ font: "google-sans", radius: "default" })

  fireEvent.click(radio("Sharp"))
  expect(radio("Sharp").getAttribute("aria-checked")).toBe("true")
  expect(saved()).toMatchObject({ font: "google-sans", radius: "none" })
})

it("turns animated icons on for one place at a time, and starts with both off", () => {
  render(<AppearanceCard />)
  const saved = () =>
    JSON.parse(localStorage.getItem("damra-preferences") ?? "{}").state
  const toggle = (name: string) => screen.getByRole("switch", { name })
  expect(toggle("Sidebar").getAttribute("aria-checked")).toBe("false")
  expect(toggle("Body").getAttribute("aria-checked")).toBe("false")

  fireEvent.click(toggle("Sidebar"))
  expect(saved()).toMatchObject({
    animateSidebarIcons: true,
    animateBodyIcons: false,
  })
  fireEvent.click(toggle("Body"))
  fireEvent.click(toggle("Sidebar"))
  expect(saved()).toMatchObject({
    animateSidebarIcons: false,
    animateBodyIcons: true,
  })
})
