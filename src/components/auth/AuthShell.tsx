import { Link } from "@tanstack/react-router"
import type { LucideIcon } from "lucide-react"
import {
  ArrowLeft,
  BarChart3,
  PanelsTopLeft,
  ShieldCheck,
  Trophy,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: "Role-based access",
    body: "Every teacher sees only what their role allows.",
  },
  {
    icon: BarChart3,
    title: "Insight for teachers",
    body: "Track mastery and spot gaps as they happen.",
  },
  {
    icon: Trophy,
    title: "Practice that motivates",
    body: "Quizzes and contests keep students coming back.",
  },
]

interface AuthShellProps {
  /** Short line above the title, e.g. "Admin console". */
  eyebrow?: string
  title: string
  description?: React.ReactNode
  /** Header link; defaults to sign-in. Pass `false` to hide it. */
  back?: false | { to: "/" | "/auth/login"; label: string }
  children: React.ReactNode
}

/**
 * Frame shared by sign-in, sign-up and both password screens: the form sits in
 * the left column, the product story beside it from lg up.
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  back = { to: "/auth/login", label: "Back to sign in" },
  children,
}: AuthShellProps) {
  const year = new Date().getFullYear()

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex min-h-dvh flex-col bg-card">
        <header className="flex h-16 items-center justify-between gap-2 px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-md lg:hidden pointer-coarse:min-h-11"
              aria-label="Damra App home"
            >
              <PanelsTopLeft className="size-5 text-primary" aria-hidden />
              <span className="font-semibold">Damra App</span>
            </Link>
            {back && (
              <Button
                asChild
                variant="ghost"
                className="text-muted-foreground lg:-ml-3.5"
              >
                <Link to={back.to}>
                  <ArrowLeft aria-hidden />
                  {back.label}
                </Link>
              </Button>
            )}
          </div>
          <ThemeToggle className="text-muted-foreground" />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[400px]">
            {eyebrow && (
              <p className="mb-1 text-sm font-medium text-primary-text">
                {eyebrow}
              </p>
            )}
            <h1 className="text-2xl font-semibold text-balance">{title}</h1>
            {description && (
              <p className="mt-2 text-sm text-muted-foreground">
                {description}
              </p>
            )}
            <div className="mt-8">{children}</div>
          </div>
        </main>

        <footer className="px-4 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          © {year} Damra App · Need help? Contact your Damra administrator.
        </footer>
      </div>

      <aside className="hidden flex-col justify-between gap-12 p-10 lg:flex xl:p-14">
        <div className="flex items-center gap-3">
          <PanelsTopLeft className="size-7 text-primary" aria-hidden />
          <div>
            <p className="font-semibold">Damra App</p>
            <p className="text-xs text-muted-foreground">Admin console</p>
          </div>
        </div>

        <div>
          <p className="max-w-md text-3xl font-semibold text-balance">
            Run your school's learning, all in one place.
          </p>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Manage courses, build quizzes and follow every student's progress
            from a single dashboard.
          </p>
          <ul className="mt-8 space-y-5">
            {VALUE_PROPS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3 text-sm">
                <Icon
                  className="mt-0.5 size-5 shrink-0 text-primary-text"
                  aria-hidden
                />
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground">© {year} Damra App</p>
      </aside>
    </div>
  )
}

interface AuthNoticeProps {
  icon: LucideIcon
  tone?: "success" | "danger"
  title: string
  children?: React.ReactNode
}

/** What happened after an auth form was sent, and what to do next. */
export function AuthNotice({
  icon: Icon,
  tone = "success",
  title,
  children,
}: AuthNoticeProps) {
  return (
    <div role="status" className="space-y-3 text-sm text-muted-foreground">
      <p className="flex items-center gap-2 font-medium text-foreground">
        <Icon
          className={cn(
            "size-5 shrink-0",
            tone === "success" ? "text-success" : "text-destructive"
          )}
          aria-hidden
        />
        {title}
      </p>
      {children}
    </div>
  )
}
