import * as React from "react"

import { controlClass } from "@/components/ui/control"
import { useFieldControl } from "@/components/ui/field"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        controlClass,
        "h-9 px-3 file:mr-3 file:h-full file:border-0 file:bg-transparent file:font-medium pointer-coarse:min-h-11",
        className
      )}
      {...useFieldControl(props)}
    />
  )
}

export { Input }
