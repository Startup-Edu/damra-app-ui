import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { WalletSheet } from "./WalletSheet"
import { ledgerService } from "../_hooks/useLedger"

const wallet = {
  success: true,
  code: 200,
  message: "",
  message_kh: "",
  data: {
    user: { id: "U1", name: "Dara", email: "dara@x.test" },
    has_wallet: true,
    balance: 140,
    ledger: 140,
    difference: 0,
    total_earnings: 200,
    by_type: [{ type: "WELCOME_BONUS" as const, total: 100, count: 1 }],
    recent: [],
  },
}

function renderSheet(canAdjust = true) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <WalletSheet userId="U1" onOpenChange={() => {}} canAdjust={canAdjust} />
    </QueryClientProvider>
  )
}

describe("WalletSheet", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(ledgerService, "userWallet").mockResolvedValue(wallet)
  })

  it("shows balance and a reconciled state", async () => {
    renderSheet()
    expect(await screen.findByText("Balance matches the ledger.")).toBeTruthy()
    expect(screen.getByText("Welcome bonus")).toBeTruthy()
  })

  it("hides the adjust form without update:wallets", async () => {
    renderSheet(false)
    await screen.findByText("Balance matches the ledger.")
    expect(screen.queryByText("Adjust balance")).toBeNull()
  })

  it("requires a reason, then sends a signed amount with a request id", async () => {
    const adjust = vi
      .spyOn(ledgerService, "adjust")
      .mockResolvedValue({
        ...wallet,
        data: { applied: true, balance: 90, transaction_id: "T1" },
      })
    renderSheet()
    await screen.findByText("Adjust balance")

    fireEvent.click(screen.getByRole("button", { name: /Remove/ }))
    fireEvent.change(screen.getByLabelText("Coins"), {
      target: { value: "50" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Remove coins" }))
    expect(await screen.findByRole("alert")).toBeTruthy()
    expect(adjust).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText("Reason"), {
      target: { value: "Duplicate reward reversed" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Remove coins" }))
    await waitFor(() => expect(adjust).toHaveBeenCalledTimes(1))
    const [userId, body] = adjust.mock.calls[0]
    expect(userId).toBe("U1")
    expect(body.amount).toBe(-50)
    expect(body.reason).toBe("Duplicate reward reversed")
    expect(body.request_id.length).toBeGreaterThanOrEqual(8)
  })
})
