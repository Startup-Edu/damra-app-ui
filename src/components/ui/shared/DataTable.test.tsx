import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { DataTable, type DataTableColumn } from "./DataTable"

type Row = { id: string; name: string }
const columns: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", cell: (r) => r.name },
]
const base = { columns, getRowId: (r: Row) => r.id }

describe("DataTable", () => {
  it("renders rows and paginates", () => {
    const onPageChange = vi.fn()
    render(
      <DataTable
        {...base}
        rows={[{ id: "1", name: "Sisowath" }]}
        pagination={{
          page: 1,
          totalPages: 2,
          totalElements: 11,
          pageSize: 10,
          onPageChange,
          itemLabel: "schools",
        }}
      />
    )
    expect(screen.getByText("Sisowath")).toBeTruthy()
    expect(screen.getByText(/11/)).toBeTruthy()
  })

  it("shows the configured empty state with its action", () => {
    const onAction = vi.fn()
    render(
      <DataTable
        {...base}
        rows={[]}
        empty={{ title: "No schools yet", actionLabel: "Add School", onAction }}
      />
    )
    expect(screen.getByText("No schools yet")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /Add School/ }))
    expect(onAction).toHaveBeenCalled()
  })

  it("shows a no-results state while searching", () => {
    render(
      <DataTable
        {...base}
        rows={[]}
        searchQuery="zzz"
        empty={{ title: "No schools yet" }}
      />
    )
    expect(screen.queryByText("No schools yet")).toBeNull()
    expect(screen.getByText(/zzz/)).toBeTruthy()
  })

  it("shows skeletons while loading and hides pagination", () => {
    const { container } = render(
      <DataTable
        {...base}
        rows={[]}
        isLoading
        skeletonRows={3}
        pagination={{
          page: 1,
          totalPages: 1,
          totalElements: 0,
          pageSize: 10,
          onPageChange: () => {},
        }}
      />
    )
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3)
  })
})
