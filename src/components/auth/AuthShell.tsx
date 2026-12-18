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
  /** Small label above the title, e.g. "Admin console". */
  eyebrow?: string
  title: string
  description?: React.ReactNode
  /** Header link; defaults to sign-in. Pass `false` to hide it. */
  back?: false | { to: "/" | "/auth/login"; label: string }
  children: React.ReactNode
}

function BrandLockup({ tileClassName }: { tileClassName?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid size-10 place-items-center rounded-xl ${tileClassName ?? "bg-primary/15 text-primary"}`}
      >
        <PanelsTopLeft className="size-5" aria-hidden />
      </span>
      <div className="leading-tight">
        <p className="text-base font-semibold tracking-tight">Damra App</p>
        <p className="text-xs text-muted-foreground">Admin console</p>
      </div>
    </div>
  )
}

/**
 * Frame shared by sign-in, sign-up and both password screens: the form sits in
 * the left column, the product story in a decorative right panel (lg and up).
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
    <div className="grid min-h-dvh bg-background font-sans text-foreground selection:bg-primary/20 lg:grid-cols-2">
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-16 items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-2 lg:hidden"
              aria-label="Damra App home"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-primary/15 text-primary">
                <PanelsTopLeft className="size-4.5" aria-hidden />
              </span>
              <span className="text-sm font-semibold tracking-tight">
                Damra App
              </span>
            </Link>
            {back && (
              <Link
                to={back.to}
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:scale-[0.97] lg:-ml-3"
              >
                <ArrowLeft className="size-4" aria-hidden />
                {back.label}
              </Link>
            )}
          </div>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[420px] animate-in duration-500 fade-in slide-in-from-bottom-2">
            <div className="space-y-2">
              {eyebrow && (
                <p className="text-[11px] font-semibold tracking-[0.14em] text-primary uppercase">
                  {eyebrow}
                </p>
              )}
              <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-[28px]">
                {title}
              </h1>
              {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
              )}
            </div>
            <div className="mt-8">{children}</div>
          </div>
        </main>

        <footer className="px-4 pb-6 sm:px-8">
          <p className="mx-auto max-w-[420px] text-center text-[11px] text-muted-foreground">
            © {year} Damra App · Need help? Contact your Damra administrator.
          </p>
        </footer>
      </div>

      <aside className="relative hidden overflow-hidden border-l border-border bg-muted/30 lg:flex lg:flex-col lg:justify-between lg:gap-12 lg:p-10 xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] mask-[radial-gradient(ellipse_70%_60%_at_50%_40%,#000_40%,transparent_100%)] bg-size-[24px_24px]" />

        <div className="relative z-10">
          <BrandLockup tileClassName="bg-primary text-primary-foreground shadow-xs" />
        </div>

        <div className="relative z-10 space-y-6">
          <p className="max-w-md text-3xl font-semibold tracking-tight text-balance">
            Run your school's learning, all in one place.
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Manage courses, build quizzes and follow every student's progress
            from a single dashboard.
          </p>
          <ul className="space-y-4">
            {VALUE_PROPS.map(({ icon: ItemIcon, title: itemTitle, body }) => (
              <li key={itemTitle} className="flex gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background/70 text-primary">
                  <ItemIcon className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-medium">{itemTitle}</p>
                  <p className="text-xs text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10">
          <p className="text-xs text-muted-foreground">© {year} Damra App</p>
        </div>
      </aside>
    </div>
  )
}

interface AuthNoticeProps {
  icon: LucideIcon
  tone?: "success" | "warning" | "danger"
  title: string
  children?: React.ReactNode
}

/** Success / info panel used after submitting an auth form. */
export function AuthNotice({
  icon: Icon,
  tone = "success",
  title,
  children,
}: AuthNoticeProps) {
  const color =
    tone === "success"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "warning"
        ? "text-amber-600 dark:text-amber-400"
        : "text-destructive"
  return (
    <div
      role="status"
      className="space-y-3 rounded-xl border border-border bg-muted/30 p-5 text-center"
    >
      <div className={`flex justify-center ${color}`}>
        <Icon className="size-8" aria-hidden />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      {children && (
        <div className="space-y-3 text-xs text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  )
}
