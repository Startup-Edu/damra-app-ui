import { Badge } from "@/components/ui/badge"
import { RichText } from "@/components/ui/rich-text"
import { DataTable, type DataTableColumn } from "@/components/ui/shared"
import { QUESTION_TYPES } from "../../_lib/labels"
import type { ParsedItem } from "./importValidation.util"

const COLUMNS: DataTableColumn<ParsedItem>[] = [
  {
    id: "question",
    header: "Question",
    cellClassName: "max-w-96",
    cell: ({ index, raw }) => (
      <>
        <div className="line-clamp-2 font-medium">
          {index}.{" "}
          <RichText
            inline
            text={raw?.question_text_en || raw?.questionTextEn || "No text"}
          />
        </div>
        <div className="line-clamp-1 text-xs font-normal text-muted-foreground">
          <RichText
            inline
            text={raw?.question_text_kh || raw?.questionTextKh}
          />
        </div>
      </>
    ),
  },
  {
    id: "type",
    header: "Type",
    cell: ({ raw }) => {
      const type = raw?.question_type || raw?.questionType || "MCQ"
      return QUESTION_TYPES[type] ?? type
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ isValid, isDuplicate }) =>
      !isValid ? (
        <Badge variant="destructive">Can't import</Badge>
      ) : isDuplicate ? (
        <Badge variant="warning">Duplicate</Badge>
      ) : (
        <Badge variant="success">Ready</Badge>
      ),
  },
  {
    id: "problems",
    header: "What's wrong",
    cellClassName: "min-w-56 whitespace-normal",
    cell: ({ errors, isDuplicate }) =>
      errors.length > 0 ? (
        <ul className="space-y-1">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : isDuplicate ? (
        "Twice in this file. The second one is skipped."
      ) : (
        "—"
      ),
  },
]

export function ImportPreview({ items }: { items: ParsedItem[] }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={items}
      getRowId={(item) => String(item.index)}
    />
  )
}
