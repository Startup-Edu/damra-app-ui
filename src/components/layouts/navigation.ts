import {
  Activity,
  BookOpen,
  ClipboardList,
  Swords,
  Coins,
  ChartLine,
  ScrollText,
  Settings,
  Trophy,
  FileQuestion,
  FolderTree,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  School,
  Layers,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react"
import type { FileRoutesByTo } from "@/routeTree.gen"
import type { User } from "@/api/auth"
import { can, isSuperRole } from "@/lib/permissions"

export interface NavItem {
  name: string
  href: keyof FileRoutesByTo
  icon: LucideIcon
  /** Permission needed to see the item; must match the page's beforeLoad guard. */
  perm?: string
  /** Shown only to ADMIN-level users (e.g. system pages without a permission). */
  adminOnly?: boolean
}

export interface NavGroup {
  groupName?: string
  items: NavItem[]
}

export const navigationGroups: NavGroup[] = [
  {
    items: [{ name: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    groupName: "Data and set-up",
    items: [
      {
        name: "Category",
        href: "/dashboard/category",
        icon: FolderTree,
        perm: "read:categories",
      },
      {
        name: "Grade",
        href: "/dashboard/grade",
        icon: GraduationCap,
        perm: "read:grades",
      },
      {
        name: "Question Type",
        href: "/dashboard/question-types",
        icon: FileQuestion,
        perm: "read:question_types",
      },
      {
        name: "Question",
        href: "/dashboard/question",
        icon: HelpCircle,
        perm: "read:questions",
      },
      {
        name: "Quiz Package",
        href: "/dashboard/quiz-packages",
        icon: BookOpen,
        perm: "read:quiz_packages",
      },
      {
        name: "Learning Path",
        href: "/dashboard/learning-path",
        icon: Layers,
        perm: "read:learning_paths",
      },
    ],
  },
  {
    groupName: "Assessments",
    items: [
      {
        name: "Exams",
        href: "/dashboard/exams",
        icon: ClipboardList,
        perm: "read:exams",
      },
      {
        name: "Contests",
        href: "/dashboard/contests",
        icon: Trophy,
        perm: "read:contests",
      },
      {
        name: "Battles",
        href: "/dashboard/battles",
        icon: Swords,
        perm: "read:battles",
        adminOnly: true,
      },
    ],
  },
  {
    groupName: "Organization",
    items: [
      {
        name: "Schools",
        href: "/dashboard/schools",
        icon: School,
        perm: "read:schools",
      },
    ],
  },
  {
    groupName: "Insights",
    items: [
      {
        name: "Reports",
        href: "/dashboard/reports",
        icon: ChartLine,
        perm: "read:reports",
        adminOnly: true,
      },
      {
        name: "Coin Ledger",
        href: "/dashboard/coin-ledger",
        icon: Coins,
        perm: "read:wallets",
      },
    ],
  },
  {
    groupName: "Authentication",
    items: [
      {
        name: "Users Management",
        href: "/dashboard/users-management",
        icon: Users,
        perm: "read:users",
      },
      {
        name: "Teacher Applications",
        href: "/dashboard/teacher-applications",
        icon: UserPlus,
        perm: "read:teacher_applications",
      },
      {
        name: "Student Verifications",
        href: "/dashboard/student-verification",
        icon: UserCheck,
        perm: "read:student_verifications",
      },
      {
        name: "Roles & Permission",
        href: "/dashboard/roles-permissions",
        icon: ShieldCheck,
        perm: "read:roles",
      },
    ],
  },
  {
    groupName: "System",
    items: [
      {
        name: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        adminOnly: true,
      },
      {
        name: "Audit Log",
        href: "/dashboard/audit-logs",
        icon: ScrollText,
        perm: "read:auditlogs",
        adminOnly: true,
      },
      {
        name: "Check Health",
        href: "/dashboard/check-health",
        icon: Activity,
        adminOnly: true,
      },
    ],
  },
]

function isVisible(item: NavItem, user: User | null): boolean {
  if (item.adminOnly) return isSuperRole(user)
  return item.perm ? can(user, item.perm) : true
}

/** Navigation filtered to what `user` may open; empty groups are dropped. */
export function visibleNavigation(user: User | null): NavGroup[] {
  return navigationGroups
    .map((g) => ({ ...g, items: g.items.filter((i) => isVisible(i, user)) }))
    .filter((g) => g.items.length > 0)
}

/** DOM id of the sidebar, for the header toggle's aria-controls. */
export const SIDEBAR_ID = "app-sidebar"
