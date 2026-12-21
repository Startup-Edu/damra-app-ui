import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Our own corner names (index.css); without this rounded-md would stay beside them.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ["lg-inner", "md-inner"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
