import * as React from "react"
import { Edit, Eye, Info, Key, Settings, Trash2 } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const ACTIONS = {
  view: { icon: Eye, label: "View" },
  edit: { icon: Edit, label: "Edit" },
  delete: { icon: Trash2, label: "Delete" },
  setting: { icon: Settings, label: "Settings" },
  key: { icon: Key, label: "Permissions" },
  info: { icon: Info, label: "Info" },
}

export type ActionType = keyof typeof ACTIONS

export interface ActionButtonProps extends ButtonProps {
  actionType: ActionType
  /** Shown on hover and used as the accessible name when it is plain text. */
  tooltip?: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
  tooltipSide?: "top" | "bottom" | "left" | "right"
}

/** Icon-only row action with a tooltip. Only `delete` gets a colour, on hover. */
export function ActionButton({
  actionType,
  tooltip,
  icon,
  tooltipSide = "top",
  className,
  variant = "ghost",
  size = "icon-sm",
  ...props
}: ActionButtonProps) {
  const action = ACTIONS[actionType]
  const Icon = icon ?? action.icon
  const text = tooltip ?? action.label

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={variant}
          size={size}
          aria-label={typeof text === "string" && text ? text : action.label}
          className={cn(
            "text-muted-foreground hover:text-foreground",
            actionType === "delete" &&
              "hover:bg-destructive-soft hover:text-destructive",
            className
          )}
          {...props}
        >
          <Icon />
        </Button>
      </TooltipTrigger>
      <TooltipContent side={tooltipSide}>{text}</TooltipContent>
    </Tooltip>
  )
}
