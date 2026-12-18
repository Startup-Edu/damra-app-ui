import * as React from "react"

import { DialogContent } from "@/components/ui/dialog"

/** A dialog on the right-hand side. On phones both are the same bottom sheet. */
function SheetContent(
  props: Omit<React.ComponentProps<typeof DialogContent>, "size">
) {
  return <DialogContent size="side" {...props} />
}

export { SheetContent }
export {
  Dialog as Sheet,
  DialogBody as SheetBody,
  DialogClose as SheetClose,
  DialogDescription as SheetDescription,
  DialogFooter as SheetFooter,
  DialogHeader as SheetHeader,
  DialogTitle as SheetTitle,
  DialogTrigger as SheetTrigger,
} from "@/components/ui/dialog"
