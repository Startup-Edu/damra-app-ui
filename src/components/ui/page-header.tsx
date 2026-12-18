import * as React from "react"
import { Link, type LinkProps } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import { cn } from "@/lib/utils"

export interface PageHeaderProps extends Omit<
  React.ComponentProps<"div">,
  "title"
> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Parent page, on detail pages. */
  back?: { to: LinkProps["to"]; label: string }
  /** Status badge and key facts, on one wrapping line under the title. */
  meta?: React.ReactNode
  /** Page actions. At most one of them is a primary button. */
  children?: React.ReactNode
}

/** Top of every page: one h1, what the page is for, and its actions. */
export function PageHeader({
  title,
  description,
  back,
  meta,
  children,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      data-slot="page-header"
      className={cn(
        "mb-5 flex flex-wrap items-end justify-between gap-4",
        className
      )}
      {...props}
    >
      {/* Actions move to their own line rather than squeeze the title. */}
      <div className="min-w-0 flex-[1_1_28rem] space-y-1">
        {back && (
          <Link
            to={back.to}
            className="mb-1 inline-flex items-center gap-1.5 rounded-xs text-sm text-muted-foreground transition-colors duration-120 hover:text-foreground pointer-coarse:min-h-11"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-semibold text-balance wrap-break-word">
          {title}
        </h1>
        {description && (
          <p className="max-w-prose text-sm text-muted-foreground">
            {description}
          </p>
        )}
        {meta && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm text-muted-foreground">
            {meta}
          </div>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  )
}
