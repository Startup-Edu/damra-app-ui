import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SortableList } from "@/components/ui/shared"
import { newItem } from "../../_lib/answers"
import type { AnswerProps } from "./AnswerFields"
import { ItemFields, replace, without } from "./ItemFields"

export function OrderAnswer({
  answers: { order },
  onChange,
  invalid,
}: AnswerProps) {
  return (
    <>
      <SortableList
        items={order}
        onReorder={(next) => onChange({ order: next })}
        onRemove={({ id }) => onChange({ order: without(order, id) })}
        getLabel={(item) => `item ${order.indexOf(item) + 1}`}
        renderItem={(item, i) => (
          <ItemFields
            label={`Item ${i + 1}`}
            item={item}
            invalid={invalid}
            onChange={(next) => onChange({ order: replace(order, next) })}
          />
        )}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange({ order: [...order, newItem("ord")] })}
      >
        <Plus /> Add item
      </Button>
    </>
  )
}
