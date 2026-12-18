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
  ArrowRight,
  UserCheck,
  type LucideIcon,
} from "lucide-react"

const actions: {
  title: string
  description: string
  href: LinkProps["to"]
  icon: LucideIcon
}[] = [
  {
    title: "Student Verifications",
    description: "Review student ID submissions & grade approvals",
    href: "/dashboard/student-verification",
    icon: UserCheck,
  },
  {
    title: "Category Setup",
    description: "Organize subjects, levels & taxonomies",
    href: "/dashboard/category",
    icon: FolderTree,
  },
  {
    title: "Quiz Packages",
    description: "Configure package bundles & economy",
    href: "/dashboard/quiz-packages",
    icon: BookOpen,
  },
  {
    title: "Learning Paths",
    description: "Curate learning nodes & sequence stages",
    href: "/dashboard/learning-path",
    icon: Layers,
  },
  {
    title: "Users Management",
    description: "Manage admin accounts & mobile players",
    href: "/dashboard/users-management",
    icon: Users,
  },
  {
    title: "Roles & Permissions",
    description: "Fine-tune RBAC authorization policies",
    href: "/dashboard/roles-permissions",
    icon: ShieldCheck,
  },
  {
    title: "System Health",
    description: "Verify API endpoints & server status",
    href: "/dashboard/check-health",
    icon: Activity,
  },
]

export function QuickActionsCard() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">
          Management Launchpad
        </CardTitle>
        <CardDescription className="text-xs">
          Direct navigation to core platform services and configurations
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.title}
                to={action.href}
                className="group flex items-start gap-3 rounded-xl border border-border bg-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent/50 hover:text-accent-foreground"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-4.5" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                      {action.title}
                    </span>
                    <ArrowRight className="size-3 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                  </div>
                  <span className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {action.description}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
