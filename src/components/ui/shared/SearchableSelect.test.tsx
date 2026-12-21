import { expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { SearchableSelect } from "./SearchableSelect"

it("asks for its options only when it opens, and says that they are loading", () => {
  const onOpen = vi.fn()
  render(
    <SearchableSelect
      options={[]}
      onChange={() => {}}
      placeholder="All roles"
      isLoading
      onOpen={onOpen}
    />
  )
  expect(onOpen).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("combobox", { name: "All roles" }))
  expect(onOpen).toHaveBeenCalledTimes(1)
  expect(screen.getByText("Loading…")).toBeTruthy()
})
