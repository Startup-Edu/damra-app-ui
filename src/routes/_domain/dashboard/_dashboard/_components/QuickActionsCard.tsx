import { Link, type LinkProps } from "@tanstack/react-router"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import {
  FolderTree,
  BookOpen,
  Layers,
  Users,
  ShieldCheck,
  Activity,
  UserCheck,
  type LucideIcon,
} from "lucide-react"

interface Shortcut {
  title: string
  description?: string
  href: LinkProps["to"]
  icon: LucideIcon
}

const ACTIONS: Shortcut[] = [
  {
    title: "Student verifications",
    description: "Review student ID submissions & grade approvals",
    href: "/dashboard/student-verification",
    icon: UserCheck,
  },
  {
    title: "Category setup",
    description: "Organize subjects, levels & taxonomies",
    href: "/dashboard/category",
    icon: FolderTree,
  },
  {
    title: "Quiz packages",
    description: "Configure package bundles & economy",
    href: "/dashboard/quiz-packages",
    icon: BookOpen,
  },
  {
    title: "Learning paths",
    description: "Curate learning nodes & sequence stages",
    href: "/dashboard/learning-path",
    icon: Layers,
  },
  {
    title: "Users management",
    description: "Manage admin accounts & mobile players",
    href: "/dashboard/users-management",
    icon: Users,
  },
  {
    title: "Roles & permissions",
    description: "Fine-tune RBAC authorization policies",
    href: "/dashboard/roles-permissions",
    icon: ShieldCheck,
  },
  {
    title: "System health",
    description: "Verify API endpoints & server status",
    href: "/dashboard/check-health",
    icon: Activity,
  },
]

/** Links to the pages people open most, inside a card. */
export function Shortcuts({ items }: { items: Shortcut[] }) {
  return (
    <CardContent className="grid gap-1 px-2 sm:grid-cols-2 2xl:grid-cols-3">
      {items.map(({ title, description, href, icon: Icon }) => (
        <Link
          key={href}
          to={href}
          className="flex min-h-11 items-center gap-3 rounded-md px-3 py-2 transition-colors duration-120 hover:bg-accent"
        >
          <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <span className="min-w-0">
            <span className="block font-medium">{title}</span>
            {description && (
              <span className="block text-xs text-muted-foreground">
                {description}
              </span>
            )}
          </span>
        </Link>
      ))}
    </CardContent>
  )
}

export function QuickActionsCard() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Management launchpad</CardTitle>
        <CardDescription>
          Direct navigation to core platform services and configurations
        </CardDescription>
      </CardHeader>
      <Shortcuts items={ACTIONS} />
    </Card>
  )
}
