import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { ApiTokensPanel } from "./ApiTokensPanel"

const page = (data: unknown[]) => ({
  success: true,
  code: 200,
  message: "",
  message_kh: "",
  data,
  page_number: 1,
  page_size: 10,
  total_elements: data.length,
  total_pages: 1,
  first: true,
  last: true,
  empty: !data.length,
})

function renderPanel(
  perms = { canCreate: true, canRotate: true, canDelete: true }
) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ApiTokensPanel {...perms} />
    </QueryClientProvider>
  )
}

describe("ApiTokensPanel", () => {
  beforeEach(() => vi.restoreAllMocks())

  it("says plainly that tokens are not accepted yet", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(page([]))
    renderPanel()
    expect(screen.getByText(/No endpoint accepts API tokens yet/)).toBeTruthy()
    expect(await screen.findByText("No API tokens")).toBeTruthy()
  })

  it("hides rotate/revoke for system and expired tokens", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(
      page([
        {
          id: "A",
          name: "System key",
          default_data: true,
          expired_date: null,
          updated_at: "2026-11-01T00:00:00Z",
          user: null,
        },
        {
          id: "B",
          name: "Old key",
          default_data: false,
          expired_date: "2020-01-01T00:00:00Z",
          updated_at: "2020-01-01T00:00:00Z",
          user: null,
        },
      ])
    )
    renderPanel()
    await screen.findByText("System key")
    expect(screen.queryByText("Rotate System key")).toBeNull()
    expect(screen.queryByText("Revoke System key")).toBeNull()
    expect(screen.queryByText("Rotate Old key")).toBeNull()
    expect(screen.getByText("Revoke Old key")).toBeTruthy()
    expect(screen.getByText("Expired")).toBeTruthy()
  })

  it("creates a token and reveals the secret once", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(page([]))
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({
      success: true,
      code: 200,
      message: "",
      message_kh: "",
      data: {
        id: "N",
        name: "SIS sync",
        token: "abc123secret",
        expired_date: null,
      },
    })
    renderPanel()
    fireEvent.click(screen.getByRole("button", { name: /New token/ }))
    const dialog = await screen.findByRole("dialog")
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Create token" })
    )
    expect(await within(dialog).findByRole("alert")).toBeTruthy()
    expect(post).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText("Name"), {
      target: { value: "SIS sync" },
    })
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Create token" })
    )
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/admin/api-token", {
        name: "SIS sync",
        expired_date: undefined,
      })
    )
    expect(
      ((await screen.findByLabelText("API token")) as HTMLInputElement).value
    ).toBe("abc123secret")
  })

  it("has no create button without create permission", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(page([]))
    renderPanel({ canCreate: false, canRotate: false, canDelete: false })
    await screen.findByText("No API tokens")
    expect(screen.queryByRole("button", { name: /New token/ })).toBeNull()
  })
})
