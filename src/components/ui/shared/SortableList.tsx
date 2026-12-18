import * as React from "react"
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ChevronDown, ChevronUp, GripVertical, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SortableListProps<T extends { id: string }> {
  items: T[]
  onReorder: (items: T[]) => void
  onRemove: (item: T) => void
  /** Plain name of an item, for its buttons' labels. */
  getLabel: (item: T) => string
  renderItem: (item: T, index: number) => React.ReactNode
}

/**
 * Numbered list people put in order: by dragging the handle, with the keyboard
 * (Space, arrows, Space), or with the up and down buttons.
 */
export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  onRemove,
  getLabel,
  renderItem,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const move = (from: number, to: number) =>
    onReorder(arrayMove(items, from, to))

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={({ active, over }) => {
        const from = items.findIndex((i) => i.id === active.id)
        const to = items.findIndex((i) => i.id === over?.id)
        if (from !== to && from >= 0 && to >= 0) move(from, to)
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ol data-slot="sortable-list" className="space-y-2">
          {items.map((item, index) => (
            <SortableRow
              key={item.id}
              id={item.id}
              index={index}
              label={getLabel(item)}
              isLast={index === items.length - 1}
              onMove={(step) => move(index, index + step)}
              onRemove={() => onRemove(item)}
            >
              {renderItem(item, index)}
            </SortableRow>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  )
}

function SortableRow({
  id,
  index,
  label,
  isLast,
  onMove,
  onRemove,
  children,
}: {
  id: string
  index: number
  label: string
  isLast: boolean
  onMove: (step: 1 | -1) => void
  onRemove: () => void
  children: React.ReactNode
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-muted p-2",
        isDragging && "relative z-10 bg-popover shadow-md"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        data-base-ui-swipe-ignore=""
        aria-label={`Reorder ${label}`}
        className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing pointer-coarse:size-11"
      >
        <GripVertical aria-hidden className="size-4" />
      </button>
      <span
        aria-hidden
        className="w-6 shrink-0 text-center text-sm font-medium text-muted-foreground tabular-nums"
      >
        {index + 1}
      </span>
      <div className="min-w-40 flex-1 text-sm">{children}</div>
      <div className="ml-auto flex shrink-0 text-muted-foreground">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${label} up`}
          disabled={index === 0}
          onClick={() => onMove(-1)}
        >
          <ChevronUp />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${label} down`}
          disabled={isLast}
          onClick={() => onMove(1)}
        >
          <ChevronDown />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${label}`}
          onClick={onRemove}
          className="hover:bg-destructive-soft hover:text-destructive"
        >
          <X />
        </Button>
      </div>
    </li>
  )
}
