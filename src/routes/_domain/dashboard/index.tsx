import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router"
import { useState } from "react"
import { getGreeting } from "@/lib/greeting"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard, StatGrid, type StatCardProps } from "@/components/ui/shared"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import {
  Users,
  FolderTree,
  BookOpen,
  Layers,
  GraduationCap,
  RefreshCw,
} from "lucide-react"
import { useAuthStore } from "@/store/useAuthStore"
import { useDashboardStatsQuery } from "./_dashboard/_hooks/useDashboard"
import { UserRatioCard } from "./_dashboard/_components/UserRatioCard"
import { QuickActionsCard } from "./_dashboard/_components/QuickActionsCard"
import { WelcomeHome } from "./_dashboard/_components/WelcomeHome"
import { can, isSuperRole } from "@/lib/permissions"
import { BattleActivityCard } from "./_battle/_components/BattleActivityCard"
import { useTeacherApplicationStatsQuery } from "./_teacher-application/_hooks/useTeacherApplications"

export const Route = createFileRoute("/_domain/dashboard/")({
  component: DashboardPage,
})

function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  // Platform stats need read:dashboard; everyone else gets a shortcut home.
  return can(user, "read:dashboard") ? <AdminOverview /> : <WelcomeHome />
}

function AdminOverview() {
  const { user } = useAuthStore()
  const teacherStats = useTeacherApplicationStatsQuery(
    can(user, "read:teacher_applications")
  )
  const pendingTeachers = teacherStats.data?.data.pending ?? 0
  const { data, isLoading, isFetching, isError, refetch, dataUpdatedAt } =
    useDashboardStatsQuery()
  const [greeting] = useState(() => getGreeting())

  const stats = data?.data
  const users = stats?.users
  const verifications = stats?.student_verifications
  const activity = (s?: { active: number; inactive: number }) =>
    s &&
    `${s.active.toLocaleString()} active, ${s.inactive.toLocaleString()} inactive`
  const tiles: (StatCardProps & { to: LinkProps["to"] })[] = [
    {
      label: "Total users",
      value: users?.total.toLocaleString() ?? "—",
      hint: activity(users),
      icon: Users,
      to: "/dashboard/users-management",
    },
    {
      label: "Student verifications",
      value: verifications?.total.toLocaleString() ?? "—",
      hint:
        verifications &&
        `${verifications.pending} pending, ${verifications.approved} approved, ${verifications.rejected} rejected`,
      icon: GraduationCap,
      to: "/dashboard/student-verification",
    },
    {
      label: "Total categories",
      value: stats?.categories.total.toLocaleString() ?? "—",
      hint: activity(stats?.categories),
      icon: FolderTree,
      to: "/dashboard/category",
    },
    {
      label: "Total quiz packages",
      value: stats?.quiz_packages.total.toLocaleString() ?? "—",
      hint: activity(stats?.quiz_packages),
      icon: BookOpen,
      to: "/dashboard/quiz-packages",
    },
    {
      label: "Total learning paths",
      value: stats?.learning_paths.total.toLocaleString() ?? "—",
      hint: activity(stats?.learning_paths),
      icon: Layers,
      to: "/dashboard/learning-path",
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greeting}, ${user?.name || "Administrator"}!`}
        description="Real-time monitoring of Damra learning ecosystem, user engagement, and curriculum assets."
      >
        {dataUpdatedAt > 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            Updated {new Date(dataUpdatedAt).toLocaleTimeString()}
          </span>
        )}
        <Button
          variant="secondary"
          onClick={() => refetch()}
          loading={isFetching}
        >
          <RefreshCw />
          Refresh stats
        </Button>
      </PageHeader>

      {pendingTeachers > 0 && (
        <Alert
          variant="info"
          action={
            <Button size="sm" variant="secondary" asChild>
              <Link
                to="/dashboard/teacher-applications"
                search={{ status: "PENDING" }}
              >
                Review
              </Link>
            </Button>
          }
        >
          <AlertTitle>
            {pendingTeachers} teacher{pendingTeachers > 1 ? "s" : ""} awaiting
            approval
          </AlertTitle>
          <AlertDescription>
            New teacher accounts can't sign in until you approve them.
          </AlertDescription>
        </Alert>
      )}

      {!!verifications?.pending && (
        <Alert
          variant="warning"
          action={
            <Button size="sm" variant="secondary" asChild>
              <Link to="/dashboard/student-verification">Review</Link>
            </Button>
          }
        >
          <AlertTitle>
            {verifications.pending} student verification
            {verifications.pending > 1 ? "s" : ""} awaiting review
          </AlertTitle>
          <AlertDescription>
            Students can't take exams until their ID card is checked.
          </AlertDescription>
        </Alert>
      )}

      {isError && (
        <Alert
          variant="destructive"
          action={
            <Button size="sm" variant="secondary" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          <AlertTitle>Couldn't load the statistics</AlertTitle>
          <AlertDescription>
            The service might be temporarily unavailable.
          </AlertDescription>
        </Alert>
      )}

      <section aria-labelledby="metrics">
        <h2 id="metrics" className="mb-3 text-base font-semibold">
          Platform metrics
        </h2>
        <StatGrid className="sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
          {tiles.map(({ to, ...tile }) => (
            <Link key={to} to={to} className="group rounded-lg">
              <StatCard
                {...tile}
                loading={isLoading}
                className="h-full transition-colors duration-120 group-hover:bg-[color-mix(in_srgb,var(--ink)_3%,var(--card))]"
              />
            </Link>
          ))}
        </StatGrid>
      </section>

      {can(user, "read:battles") && isSuperRole(user) && <BattleActivityCard />}

      <section className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <UserRatioCard
            total={users?.total ?? 0}
            active={users?.active ?? 0}
            inactive={users?.inactive ?? 0}
            isLoading={isLoading}
          />
        </div>
        <div className="lg:col-span-3">
          <QuickActionsCard />
        </div>
      </section>
    </div>
  )
}
