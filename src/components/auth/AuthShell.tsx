import { Link } from '@tanstack/react-router'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface AuthShellProps {
  icon: LucideIcon
  title: string
  description?: React.ReactNode
  /** Back link to sign-in (default true). */
  backToLogin?: boolean
  children: React.ReactNode
  width?: 'sm' | 'md'
}

/** Shared frame for the sign-up / password pages (grid background + card). */
export function AuthShell({ icon: Icon, title, description, backToLogin = true, children, width = 'sm' }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4 font-sans text-foreground transition-colors duration-300 sm:p-8">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[24px_24px] mask-[radial-gradient(ellipse_60%_60%_at_50%_50%,#000_30%,transparent_100%)]" />
      <Card
        className={`relative z-10 w-full overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 ${
          width === 'md' ? 'max-w-120' : 'max-w-110'
        }`}
      >
        <div className="flex flex-col gap-6 p-6 sm:p-8">
          {backToLogin && (
            <div className="flex items-center">
              <Link
                to="/auth/login"
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:scale-[0.97]"
              >
                <ArrowLeft className="size-4" /> Back to Sign In
              </Link>
            </div>
          )}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
          </div>
          {children}
        </div>
      </Card>
    </div>
  )
}

/** Success / info panel used after submitting an auth form. */
export function AuthNotice({
  icon: Icon,
  tone = 'success',
  title,
  children,
}: {
  icon: LucideIcon
  tone?: 'success' | 'warning' | 'danger'
  title: string
  children?: React.ReactNode
}) {
  const color =
    tone === 'success'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-destructive'
  return (
    <div role="status" className="space-y-3 rounded-xl border border-border bg-muted/40 p-5 text-center">
      <div className={`flex justify-center ${color}`}>
        <Icon className="size-8" />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      {children && <div className="space-y-3 text-xs text-muted-foreground">{children}</div>}
    </div>
  )
}
