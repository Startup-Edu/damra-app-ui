import { createFileRoute, Link } from "@tanstack/react-router"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
  Map,
  Swords,
  Coins,
  Check,
  ChevronRight,
  ShieldCheck,
  BarChart3,
  Sun,
  Moon,
} from "lucide-react"

// Define the root route
export const Route = createFileRoute("/")({
  component: LandingPage,
})

function LandingPage() {
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"
  const toggleTheme = () => setTheme(isDark ? "light" : "dark")

  return (
    <div className="relative flex min-h-screen flex-col bg-background font-sans text-foreground transition-colors duration-300 selection:bg-primary/20">
      {/* Subtle Grid Background (Spans full screen) */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] bg-[size:24px_24px]" />

      {/* FULL WIDTH NAVIGATION */}
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md transition-colors duration-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2 text-xl font-bold tracking-tight text-primary">
              Damra App
            </div>
            <div className="hidden space-x-8 text-sm font-medium text-muted-foreground md:flex">
              <a href="#paths" className="transition-colors hover:text-primary">
                Learning Paths
              </a>
              <a
                href="#battles"
                className="transition-colors hover:text-primary"
              >
                Arena
              </a>
              <a
                href="#schools"
                className="transition-colors hover:text-primary"
              >
                For Schools
              </a>
            </div>
            <div className="flex items-center space-x-2 text-sm font-medium sm:space-x-4">
              {/* Dark/Light Mode Toggle */}
              <button
                onClick={toggleTheme}
                className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-[0.95]"
                aria-label="Toggle theme"
                title="Toggle theme"
              >
                {isDark ? (
                  <Sun className="size-5" />
                ) : (
                  <Moon className="size-5" />
                )}
              </button>

              <Link
                to="/auth/login"
                className="hidden rounded-lg px-4 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:block"
              >
                Log In
              </Link>
              <Link
                to="/auth/register"
                className="rounded-lg bg-primary px-4 py-2 text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.97]"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* BORDERED BODY WRAPPER */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 border-x border-border shadow-[0_0_40px_-15px_rgba(0,0,0,0.05)] dark:shadow-[0_0_40px_-15px_rgba(0,0,0,0.2)]">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden px-4 pt-24 pb-20 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
          <div className="text-center">
            {/* Announcement Badge */}
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary backdrop-blur-xs">
              <span className="flex h-2 w-2 rounded-full bg-primary" />
              Damra App 1.0 is on development mode
            </div>

            <h1 className="mb-6 text-5xl font-extrabold tracking-tight text-foreground sm:text-7xl">
              Learn like a{" "}
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Genius.
              </span>
              <br />
              Compete like a{" "}
              <span className="text-muted-foreground">Champion.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Conquer structured learning paths, unlock epic achievements, and
              wager your knowledge in real-time multiplayer arenas.
            </p>

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 px-6 text-base font-semibold"
              >
                <Link to="/auth/login" className="flex items-center gap-2">
                  Start Your Journey <ChevronRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 px-6 text-base font-semibold"
              >
                <a href="#paths">Explore Platform</a>
              </Button>
            </div>
          </div>
        </section>

        {/* HORIZONTAL DIVIDER */}
        <div className="relative flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
          <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="absolute h-[1px] w-1/4 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 blur-[1px]" />
        </div>

        {/* FEATURES GRID */}
        <section id="paths" className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground">
              Engineered for Mastery
            </h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Powered by a robust assessment engine, Damra combines structured
              curriculum with high-stakes gamification.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Feature 1 */}
            <div className="group rounded-2xl border border-border bg-card/80 p-8 backdrop-blur-sm transition-all">
              <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-border bg-muted">
                <Map className="size-6 text-foreground transition-colors group-hover:text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                Interactive Paths
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Follow curated maps designed by educators. Complete nodes, earn
                XP, and master complex subjects step-by-step.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group rounded-2xl border border-border bg-card/80 p-8 backdrop-blur-sm transition-all">
              <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-border bg-muted">
                <Swords className="size-6 text-foreground transition-colors group-hover:text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                Multiplayer Battles
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Host or join live battle rooms. Pay the entry fee, race against
                the clock, and take the prize pool if you rank first.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group rounded-2xl border border-border bg-card/80 p-8 backdrop-blur-sm transition-all">
              <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-border bg-muted">
                <Coins className="size-6 text-foreground transition-colors group-hover:text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                Rich Economy
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every answer matters. Grind for XP to unlock exclusive badges
                and accumulate coins to enter global admin contests.
              </p>
            </div>
          </div>
        </section>

        {/* SECOND TAILWIND STYLE HORIZONTAL DIVIDER */}
        <div className="relative flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
          <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
        </div>

        {/* B2B / SCHOOLS SECTION */}
        <section id="schools" className="px-4 py-16 pb-24 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-16 lg:flex-row">
            <div className="w-full lg:w-1/2">
              <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground">
                Built for Institutions.
                <br />
                <span className="text-muted-foreground">
                  Secured for Students.
                </span>
              </h2>
              <ul className="mt-8 space-y-6">
                <li className="flex items-start">
                  <div className="mt-1 mr-4 shrink-0 rounded-md border border-border bg-muted p-1.5">
                    <ShieldCheck className="size-4" />
                  </div>
                  <div>
                    <h4 className="mb-1 text-base font-semibold text-foreground">
                      Verified Grade Locking
                    </h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Keep exams secure. Students must be authenticated and
                      verified to enter specific grade-level content.
                    </p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="mt-1 mr-4 shrink-0 rounded-md border border-border bg-muted p-1.5">
                    <Check className="size-4" />
                  </div>
                  <div>
                    <h4 className="mb-1 text-base font-semibold text-foreground">
                      Blind Grading & Feedback
                    </h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Review individual exam attempts, award marks for
                      open-ended questions, and leave personalized insights.
                    </p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="mt-1 mr-4 shrink-0 rounded-md border border-border bg-muted p-1.5">
                    <BarChart3 className="size-4" />
                  </div>
                  <div>
                    <h4 className="mb-1 text-base font-semibold text-foreground">
                      Isolated Tenant Environments
                    </h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Custom dashboards, role-based access control (RBAC), and
                      leaderboards segmented perfectly by school.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* FULL WIDTH FOOTER */}
      <footer className="relative z-10 mt-auto w-full border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
          <div className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
            Built with Drive, Guide by Dream
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Damra App. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
