import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const alertVariants = cva(
  "flex w-full flex-wrap items-start gap-x-3 gap-y-2 rounded-lg px-4 py-3 text-left text-sm text-foreground",
  {
    variants: {
      variant: {
        default: "bg-muted",
        info: "bg-info-soft",
        success: "bg-success-soft",
        warning: "bg-warning-soft",
        destructive: "bg-destructive-soft",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const ICONS: Record<
  NonNullable<VariantProps<typeof alertVariants>["variant"]>,
  { icon: LucideIcon; className: string }
> = {
  default: { icon: Info, className: "text-muted-foreground" },
  info: { icon: Info, className: "text-info" },
  success: { icon: CircleCheck, className: "text-success" },
  warning: { icon: TriangleAlert, className: "text-warning" },
  destructive: { icon: CircleAlert, className: "text-destructive" },
}

/**
 * Message inside the page or a dialog. Errors interrupt screen readers; the
 * other tones wait their turn.
 */
function Alert({
  className,
  variant,
  action,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Button or link shown at the end; wraps below the text on phones. */
    action?: React.ReactNode
  }) {
  const { icon: Icon, className: iconClass } = ICONS[variant ?? "default"]

  return (
    <div
      data-slot="alert"
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon aria-hidden className={cn("mt-0.75 size-4 shrink-0", iconClass)} />
      <div className="min-w-48 flex-1">{children}</div>
      {action && (
        <div className="flex shrink-0 gap-2 self-center">{action}</div>
      )}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-muted-foreground [&_a]:underline [&_a]:underline-offset-3",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }
