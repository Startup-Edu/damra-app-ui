import * as React from "react"

import { controlClass } from "@/components/ui/control"
import { useFieldControl } from "@/components/ui/field"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        controlClass,
        "field-sizing-content min-h-20 resize-y px-3 py-2",
        className
      )}
      {...useFieldControl(props)}
    />
  )
}

export { Textarea }
