import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { PasswordField } from "./PasswordField"

describe("PasswordField", () => {
  it("reveals and re-hides the password", () => {
    render(<PasswordField label="Password" defaultValue="Secret1!" />)

    const input = screen.getByLabelText("Password") as HTMLInputElement
    expect(input.type).toBe("password")

    fireEvent.click(screen.getByRole("button", { name: "Show password" }))
    expect(input.type).toBe("text")

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }))
    expect(input.type).toBe("password")
  })

  it("ties an error to the input", () => {
    render(<PasswordField label="Password" error="Passwords do not match." />)

    const input = screen.getByLabelText("Password")
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(
      document.getElementById(input.getAttribute("aria-describedby")!)
        ?.textContent
    ).toBe("Passwords do not match.")
  })
})
