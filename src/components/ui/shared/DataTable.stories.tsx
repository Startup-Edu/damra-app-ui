import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Plus } from "lucide-react"
import { expect, fn } from "storybook/test"

import { ActionButton } from "@/components/ui/action-button"
import { Card } from "@/components/ui/card"
import { DataTable, type DataTableColumn } from "./DataTable"
import { SearchableSelect } from "./SearchableSelect"
import { ActiveBadge } from "./StatusBadge"
import { TableToolbar } from "./TableToolbar"

interface School {
  id: string
  name: string
  nameKh: string
  province: string
  students: number
  active: boolean
}

const ROWS: School[] = [
  {
    id: "1",
    name: "Preah Sisowath High School",
    nameKh: "វិទ្យាល័យ ព្រះស៊ីសុវត្ថិ",
    province: "Phnom Penh",
    students: 4210,
    active: true,
  },
  {
    id: "2",
    name: "Hun Sen Angkor High School",
    nameKh: "វិទ្យាល័យ ហ៊ុន សែន អង្គរ",
    province: "Siem Reap",
    students: 980,
    active: true,
  },
  {
    id: "3",
    name: "Net Yang High School",
    nameKh: "វិទ្យាល័យ នេត យ៉ង់",
    province: "Battambang",
    students: 1875,
    active: false,
  },
]

const columns: DataTableColumn<School>[] = [
  {
    id: "name",
    header: "School",
    cell: (s) => (
      <>
        <span className="block font-medium">{s.name}</span>
        <span className="block text-xs font-normal text-muted-foreground">
          {s.nameKh}
        </span>
      </>
    ),
  },
  { id: "province", header: "Province", cell: (s) => s.province },
  {
    id: "students",
    header: "Students",
    align: "right",
    cell: (s) => s.students.toLocaleString("en-US"),
  },
  {
    id: "status",
    header: "Status",
    cell: (s) => <ActiveBadge active={s.active} />,
  },
  {
    id: "actions",
    header: "",
    cell: (s) => (
      <>
        <ActionButton actionType="edit" tooltip={`Edit ${s.name}`} />
        <ActionButton actionType="delete" tooltip={`Delete ${s.name}`} />
      </>
    ),
  },
]

const base = {
  columns: columns as DataTableColumn<unknown>[],
  getRowId: (row: unknown) => (row as School).id,
  rows: ROWS as unknown[],
}

const meta = {
  title: "Components/Data/DataTable",
  component: DataTable<unknown>,
  args: base,
  render: (args) => (
    <Card>
      <DataTable {...args} />
    </Card>
  ),
} satisfies Meta<typeof DataTable<unknown>>

export default meta
type Story = StoryObj<typeof meta>

const pagination = {
  page: 1,
  totalPages: 12,
  totalElements: 118,
  pageSize: 10,
  onPageChange: fn(),
  itemLabel: "schools",
}

export const Default: Story = { args: { pagination } }

/** Below 768px every row becomes a card, so nothing scrolls sideways. */
export const Phone: Story = {
  args: { pagination },
  globals: { viewport: { value: "phone" } },
}

/** Rows that open something: click anywhere, or Tab to the name and press Enter. */
export const ClickableRows: Story = {
  args: { onRowClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    canvas.getByRole("button", { name: /^Preah Sisowath/ }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRowClick).toHaveBeenCalledTimes(1)

    await userEvent.click(canvas.getByText("Siem Reap"))
    await expect(args.onRowClick).toHaveBeenCalledTimes(2)

    // Buttons in the row do their own job only.
    await userEvent.click(
      canvas.getByRole("button", { name: "Edit Net Yang High School" })
    )
    await expect(args.onRowClick).toHaveBeenCalledTimes(2)
  },
}

export const Loading: Story = { args: { isLoading: true, rows: [] } }

export const Empty: Story = {
  args: {
    rows: [],
    empty: {
      title: "No schools yet",
      description: "Students pick their school when they sign up.",
      actionLabel: "Add school",
      actionIcon: Plus,
      onAction: fn(),
    },
  },
}

export const NoSearchResults: Story = {
  args: { rows: [], searchQuery: "sisowat", onClearSearch: fn() },
}

export const NoFilterMatches: Story = {
  args: { rows: [], isFiltered: true, onResetFilters: fn() },
}

export const LoadError: Story = {
  args: { rows: [], isError: true, onRetry: fn() },
}

function ToolbarExample() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("active")
  const rows = ROWS.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) &&
      (!status || r.active === (status === "active"))
  )
  const reset = () => setStatus("")
  return (
    <Card>
      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search schools"
        activeFilterCount={status ? 1 : 0}
        onResetFilters={reset}
        onRefresh={() => {}}
        filters={
          <SearchableSelect
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
            value={status}
            onChange={setStatus}
            placeholder="Any status"
            className="w-40"
          />
        }
      />
      <DataTable
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        searchQuery={search}
        onClearSearch={() => setSearch("")}
        isFiltered={!!status}
        onResetFilters={reset}
        pagination={{
          ...pagination,
          totalPages: 1,
          totalElements: rows.length,
        }}
      />
    </Card>
  )
}

/** On phones the filters move into a sheet behind one button. */
export const WithToolbar: Story = {
  render: () => <ToolbarExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "zzz")
    await expect(canvas.getByText("No results for “zzz”")).toBeVisible()
    await userEvent.click(
      canvas.getAllByRole("button", { name: "Clear search" })[0]
    )
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }))
    await expect(canvas.getByText("Net Yang High School")).toBeVisible()
  },
}

export const WithToolbarOnPhone: Story = {
  render: () => <ToolbarExample />,
  globals: { viewport: { value: "phone" } },
}
