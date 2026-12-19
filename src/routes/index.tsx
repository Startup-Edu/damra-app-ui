import { createFileRoute, Link } from "@tanstack/react-router"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  Map,
  Swords,
  Coins,
  Check,
  ChevronRight,
  ShieldCheck,
  BarChart3,
} from "lucide-react"

export const Route = createFileRoute("/")({
  component: LandingPage,
})

const SECTIONS = [
  { href: "#paths", label: "Learning paths" },
  { href: "#battles", label: "Arena" },
  { href: "#schools", label: "For schools" },
]

const FEATURES = [
  {
    icon: Map,
    title: "Interactive paths",
    body: "Follow curated maps designed by educators. Complete nodes, earn XP, and master complex subjects step-by-step.",
  },
  {
    id: "battles",
    icon: Swords,
    title: "Multiplayer battles",
    body: "Host or join live battle rooms. Pay the entry fee, race against the clock, and take the prize pool if you rank first.",
  },
  {
    icon: Coins,
    title: "Rich economy",
    body: "Every answer matters. Grind for XP to unlock exclusive badges and accumulate coins to enter global admin contests.",
  },
]

const FOR_SCHOOLS = [
  {
    icon: ShieldCheck,
    title: "Verified grade locking",
    body: "Keep exams secure. Students must be authenticated and verified to enter specific grade-level content.",
  },
  {
    icon: Check,
    title: "Blind grading & feedback",
    body: "Review individual exam attempts, award marks for open-ended questions, and leave personalized insights.",
  },
  {
    icon: BarChart3,
    title: "Isolated tenant environments",
    body: "Custom dashboards, role-based access control (RBAC), and leaderboards segmented perfectly by school.",
  },
]

const WIDTH = "mx-auto w-full max-w-6xl px-4 sm:px-6"

function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-background">
        <div
          className={`${WIDTH} flex h-16 items-center justify-between gap-4`}
        >
          <span className="text-lg font-semibold">Damra App</span>
          <nav
            aria-label="Sections"
            className="hidden gap-8 text-sm text-muted-foreground md:flex"
          >
            {SECTIONS.map(({ href, label }) => (
              <a key={href} href={href} className="hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle className="text-muted-foreground" />
            <Button asChild variant="ghost" className="max-md:hidden">
              <Link to="/auth/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link to="/auth/register">Sign up</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className={`${WIDTH} flex-1`}>
        <section className="py-20 text-center sm:py-28">
          <p className="text-sm font-medium text-primary-text">
            Damra App 1.0 is on development mode
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Learn like a <span className="text-primary-text">Genius.</span>
            <br />
            Compete like a{" "}
            <span className="text-muted-foreground">Champion.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
            Conquer structured learning paths, unlock epic achievements, and
            wager your knowledge in real-time multiplayer arenas.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/auth/login">
                Start your journey <ChevronRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href="#paths">Explore platform</a>
            </Button>
          </div>
        </section>

        <section id="paths" className="scroll-mt-16 py-12">
          <h2 className="text-2xl font-semibold">Engineered for mastery</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Powered by a robust assessment engine, Damra combines structured
            curriculum with high-stakes gamification.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {FEATURES.map(({ id, icon: Icon, title, body }) => (
              <div
                key={title}
                id={id}
                className="scroll-mt-20 rounded-lg bg-card p-6"
              >
                <Icon aria-hidden className="size-6 text-primary-text" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="schools"
          className="grid scroll-mt-16 gap-8 py-12 pb-24 lg:grid-cols-2"
        >
          <h2 className="text-2xl font-semibold">
            Built for institutions.
            <br />
            <span className="text-muted-foreground">Secured for students.</span>
          </h2>
          <ul className="space-y-6">
            {FOR_SCHOOLS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <Icon
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-primary-text"
                />
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={`${WIDTH} py-8`}>
        <div className="flex flex-col items-center justify-between gap-2 text-sm text-muted-foreground md:flex-row">
          <p>Built with Drive, Guide by Dream</p>
          <p>© {new Date().getFullYear()} Damra App. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
