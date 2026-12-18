import { Link } from "@tanstack/react-router"
import type { ErrorComponentProps } from "@tanstack/react-router"
import {
  Loader2,
  SearchX,
  ShieldX,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface StatusPageProps {
  icon: LucideIcon
  code?: string
  title: string
  description: string
  children?: React.ReactNode
  fullScreen?: boolean
}

function StatusPage({
  icon: Icon,
  code,
  title,
  description,
  children,
  fullScreen,
}: StatusPageProps) {
  return (
    <div
      className={
        fullScreen
          ? "flex min-h-screen w-full items-center justify-center bg-background p-6 text-foreground"
          : "flex min-h-[60vh] w-full items-center justify-center p-6"
      }
    >
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <Icon className="size-6 text-muted-foreground" />
        </div>
        {code && (
          <p className="text-sm font-semibold text-muted-foreground">{code}</p>
        )}
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
        {children && <div className="mt-2 flex gap-2">{children}</div>}
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <StatusPage
      fullScreen
      icon={SearchX}
      code="404"
      title="Page not found"
      description="The page you're looking for doesn't exist or has moved."
    >
      <Button asChild>
        <Link to="/dashboard">Go to dashboard</Link>
      </Button>
    </StatusPage>
  )
}

export function ForbiddenPage() {
  return (
    <StatusPage
      icon={ShieldX}
      code="403"
      title="You don't have access to this page"
      description="Your role doesn't include the permission this page needs. Ask an administrator if you think this is a mistake."
    >
      <Button asChild variant="outline">
        <Link to="/dashboard">Back to dashboard</Link>
      </Button>
    </StatusPage>
  )
}

export function RouteErrorPage({ error, reset }: ErrorComponentProps) {
  return (
    <StatusPage
      fullScreen
      icon={TriangleAlert}
      title="Something went wrong"
      description={
        error instanceof Error && error.message
          ? error.message
          : "An unexpected error occurred."
      }
    >
      <Button onClick={reset}>Try again</Button>
      <Button asChild variant="outline">
        <Link to="/dashboard">Go to dashboard</Link>
      </Button>
    </StatusPage>
  )
}

export function PendingPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-semibold text-muted-foreground">Loading…</p>
      </div>
    </div>
  )
}
