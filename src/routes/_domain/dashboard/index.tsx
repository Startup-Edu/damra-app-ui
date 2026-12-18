import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import { getGreeting } from "@/lib/greeting"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import {
  Users,
  FolderTree,
  BookOpen,
  Layers,
  RefreshCw,
  Clock,
} from "lucide-react"
import { useAuthStore } from "@/store/useAuthStore"
import { useDashboardStatsQuery } from "./_dashboard/_hooks/useDashboard"
import { StatCard } from "./_dashboard/_components/StatCard"
import { VerificationStatCard } from "./_dashboard/_components/VerificationStatCard"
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
  const { data, isLoading, isFetching, isError, refetch } =
    useDashboardStatsQuery()

  const [greeting] = useState(() => getGreeting())
  const [lastRefreshed, setLastRefreshed] = useState(() =>
    new Date().toLocaleTimeString()
  )

  const handleRefresh = async () => {
    await refetch()
    setLastRefreshed(new Date().toLocaleTimeString())
  }

  const stats = data?.data

  const usersData = stats?.users || { total: 0, active: 0, inactive: 0 }
  const categoriesData = stats?.categories || {
    total: 0,
    active: 0,
    inactive: 0,
  }
  const quizPackagesData = stats?.quiz_packages || {
    total: 0,
    active: 0,
    inactive: 0,
  }
  const learningPathsData = stats?.learning_paths || {
    total: 0,
    active: 0,
    inactive: 0,
  }
  const studentVerificationsData = stats?.student_verifications || {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  }

  return (
    <div className="flex flex-col gap-6 pb-8 text-foreground">
      {/* Header Banner */}
      <Card className="py-0">
        <CardHeader className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex flex-col gap-2">
            <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {greeting}, {user?.name || "Administrator"}!
            </CardTitle>
            <CardDescription className="max-w-xl text-xs text-muted-foreground sm:text-sm">
              Real-time monitoring of Damra learning ecosystem, user engagement,
              and curriculum assets.
            </CardDescription>
          </div>

          {/* Quick Action Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {lastRefreshed && (
              <Badge
                variant="outline"
                className="hidden h-7! gap-1.5 rounded-md px-3 py-2! font-mono text-xs sm:inline-flex"
              >
                <Clock className="size-4 text-muted-foreground" />
                Updated {lastRefreshed}
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              className="h-7!"
              onClick={handleRefresh}
              disabled={isFetching}
            >
              {isFetching ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RefreshCw data-icon="inline-start" />
              )}
              {isFetching ? "Syncing..." : "Refresh Stats"}
            </Button>
          </div>
        </CardHeader>
      </Card>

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

      {!isLoading && studentVerificationsData.pending > 0 && (
        <Alert
          variant="warning"
          action={
            <Button size="sm" variant="secondary" asChild>
              <Link to="/dashboard/student-verification">Review</Link>
            </Button>
          }
        >
          <AlertTitle>
            {studentVerificationsData.pending} student verification
            {studentVerificationsData.pending > 1 ? "s" : ""} awaiting review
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
            <Button size="sm" variant="secondary" onClick={handleRefresh}>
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

      {/* 5 Core Platform Metric Cards */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
            Platform Metrics
          </h2>
          <span className="text-xs text-muted-foreground">
            Live database counts
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-5">
          {/* Total Users */}
          <StatCard
            title="Total Users"
            total={usersData.total}
            active={usersData.active}
            inactive={usersData.inactive}
            icon={Users}
            href="/dashboard/users-management"
            linkText="Manage Users"
            isLoading={isLoading}
          />

          {/* Student Verifications */}
          <VerificationStatCard
            total={studentVerificationsData.total}
            pending={studentVerificationsData.pending}
            approved={studentVerificationsData.approved}
            rejected={studentVerificationsData.rejected}
            isLoading={isLoading}
          />

          {/* Total Category */}
          <StatCard
            title="Total Categories"
            total={categoriesData.total}
            active={categoriesData.active}
            inactive={categoriesData.inactive}
            icon={FolderTree}
            href="/dashboard/category"
            linkText="View Categories"
            isLoading={isLoading}
          />

          {/* Total Quiz Package */}
          <StatCard
            title="Total Quiz Packages"
            total={quizPackagesData.total}
            active={quizPackagesData.active}
            inactive={quizPackagesData.inactive}
            icon={BookOpen}
            href="/dashboard/quiz-packages"
            linkText="Manage Packages"
            isLoading={isLoading}
          />

          {/* Total Learning Path */}
          <StatCard
            title="Total Learning Paths"
            total={learningPathsData.total}
            active={learningPathsData.active}
            inactive={learningPathsData.inactive}
            icon={Layers}
            href="/dashboard/learning-path"
            linkText="Explore Paths"
            isLoading={isLoading}
          />
        </div>
      </section>

      {can(user, "read:battles") && isSuperRole(user) && <BattleActivityCard />}

      {/* Detailed Insights & Quick Actions Section */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* User Activity Ratio Breakdown */}
        <div className="lg:col-span-6 xl:col-span-5">
          <UserRatioCard
            total={usersData.total}
            active={usersData.active}
            inactive={usersData.inactive}
            isLoading={isLoading}
          />
        </div>

        {/* Quick Launchpad Shortcuts */}
        <div className="lg:col-span-6 xl:col-span-7">
          <QuickActionsCard />
        </div>
      </section>
    </div>
  )
}
