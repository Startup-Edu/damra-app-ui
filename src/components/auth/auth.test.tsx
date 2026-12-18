import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { Mail } from "lucide-react"
import { AuthAlert } from "./AuthAlert"
import { AuthField, PasswordField } from "./AuthField"

describe("AuthAlert", () => {
  it("announces errors as alerts with title and message", () => {
    render(
      <AuthAlert title="Authentication failed">
        Wrong email or password.
      </AuthAlert>
    )

    const alert = screen.getByRole("alert")
    expect(alert.textContent).toContain("Authentication failed")
    expect(alert.textContent).toContain("Wrong email or password.")
  })

  it("announces account-state warnings as status and renders the action", () => {
    render(
      <AuthAlert
        tone="warning"
        title="Your account is awaiting approval"
        action={<button>Resend</button>}
      >
        An administrator is reviewing it.
      </AuthAlert>
    )

    const status = screen.getByRole("status")
    expect(status.textContent).toContain("Your account is awaiting approval")
    expect(screen.getByRole("button", { name: "Resend" })).toBeTruthy()
    expect(screen.queryByRole("alert")).toBeNull()
  })
})

describe("AuthField", () => {
  it("links the label to the input and forwards input props", () => {
    render(
      <AuthField
        label="Email address"
        icon={Mail}
        hint="We never share it."
        type="email"
        placeholder="name@example.com"
        defaultValue="teacher@school.edu.kh"
      />
    )

    const input = screen.getByLabelText("Email address") as HTMLInputElement
    const hint = screen.getByText("We never share it.")
    expect(input.type).toBe("email")
    expect(input.value).toBe("teacher@school.edu.kh")
    expect(input.getAttribute("aria-describedby")).toBe(hint.id)
  })

  it("renders the header action beside the label", () => {
    render(
      <AuthField
        label="Password"
        headerAction={<a href="/auth/forget-password">Forgot password?</a>}
      />
    )

    expect(screen.getByRole("link", { name: "Forgot password?" })).toBeTruthy()
  })

  it("propagates disabled state to the control", () => {
    render(<AuthField label="Email" disabled />)

    expect((screen.getByLabelText("Email") as HTMLInputElement).disabled).toBe(
      true
    )
  })
})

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
})
