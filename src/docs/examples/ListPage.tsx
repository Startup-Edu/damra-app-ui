import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import {
  ActiveBadge,
  ConfirmationModal,
  DataTable,
  SearchableSelect,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { FormDialogExample } from "./FormDialogExample"

export interface Grade {
  id: string
  nameEn: string
  nameKh: string
  students: number
  active: boolean
}

const PAGE_SIZE = 5
const KHMER_NUMBERS = ["៧", "៨", "៩", "១០", "១១", "១២"]
const GRADES: Grade[] = KHMER_NUMBERS.map((n, i) => ({
  id: String(i),
  nameEn: `Grade ${i + 7}`,
  nameKh: `ថ្នាក់ទី ${n}`,
  students: 1250 + i * 137,
  active: i > 0,
}))
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]

export function ListPage() {
  const [grades, setGrades] = useState(GRADES)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Grade | null>(null)
  const [toDelete, setToDelete] = useState<Grade | null>(null)

  // With an API this is one query: page, search and filters are its parameters.
  const matches = grades.filter(
    (g) =>
      g.nameEn.toLowerCase().includes(search.toLowerCase()) &&
      (!status || g.active === (status === "active"))
  )
  const rows = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openForm = (grade: Grade | null) => {
    setEditing(grade)
    setFormOpen(true)
  }
  const resetFilters = () => {
    setStatus("")
    setPage(1)
  }

  const columns = useMemo<DataTableColumn<Grade>[]>(
    () => [
      {
        id: "name",
        header: "Grade",
        cell: (g) => (
          <>
            <div className="font-medium">{g.nameEn}</div>
            <div className="text-xs font-normal text-muted-foreground">
              {g.nameKh}
            </div>
          </>
        ),
      },
      {
        id: "students",
        header: "Students",
        align: "right",
        cell: (g) => g.students.toLocaleString("en-US"),
      },
      {
        id: "status",
        header: "Status",
        cell: (g) => <ActiveBadge active={g.active} />,
      },
      {
        id: "actions",
        header: "Actions",
        cell: (g) => (
          <div className="flex justify-end gap-1">
            <ActionButton
              actionType="edit"
              tooltip={`Edit ${g.nameEn}`}
              onClick={() => openForm(g)}
            />
            <ActionButton
              actionType="delete"
              tooltip={`Delete ${g.nameEn}`}
              onClick={() => setToDelete(g)}
            />
          </div>
        ),
      },
    ],
    []
  )

  return (
    <>
      <PageHeader
        title="Grades"
        description="Grades that students, questions and exams belong to."
      >
        <Button onClick={() => openForm(null)}>
          <Plus /> Add grade
        </Button>
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search grades"
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          filters={
            <SearchableSelect
              options={STATUS_OPTIONS}
              value={status}
              onChange={(value) => {
                setStatus(value)
                setPage(1)
              }}
              placeholder="Any status"
              triggerClassName="w-36"
            />
          }
          activeFilterCount={status ? 1 : 0}
          onResetFilters={resetFilters}
        />
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(g) => g.id}
          searchQuery={search || undefined}
          onClearSearch={() => setSearch("")}
          isFiltered={!!status}
          onResetFilters={resetFilters}
          empty={{
            title: "No grades yet",
            description: "Add the grades your students are in.",
            actionLabel: "Add grade",
            onAction: () => openForm(null),
          }}
          pagination={{
            page,
            totalPages: Math.ceil(matches.length / PAGE_SIZE),
            totalElements: matches.length,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "grades",
          }}
        />
      </Card>

      <FormDialogExample
        open={formOpen}
        onOpenChange={setFormOpen}
        grade={editing}
        onSave={(values) => {
          setGrades((all) =>
            editing
              ? all.map((g) => (g.id === editing.id ? { ...g, ...values } : g))
              : [...all, { id: crypto.randomUUID(), students: 0, ...values }]
          )
          toast.success(editing ? "Grade updated" : "Grade added")
        }}
      />

      <ConfirmationModal
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        variant="destructive"
        title="Delete this grade?"
        description={`${toDelete?.nameEn} will be removed. This can't be undone.`}
        confirmText="Delete grade"
        onConfirm={() => {
          setGrades((all) => all.filter((g) => g.id !== toDelete?.id))
          setToDelete(null)
          toast.success("Grade deleted")
        }}
      />
    </>
  )
}
