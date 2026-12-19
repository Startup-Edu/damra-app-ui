import { createFileRoute } from "@tanstack/react-router"
import { requireSuperRole } from "@/lib/route-guards"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from "lucide-react"
import { healthApi, type HealthResponse } from "@/api/health"

export const Route = createFileRoute("/_domain/dashboard/check-health")({
  beforeLoad: requireSuperRole,
  component: CheckHealthPage,
})

function CheckHealthPage() {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")
  const [response, setResponse] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<string | null>(null)

  const checkHealth = async () => {
    setStatus("loading")
    setError(null)
    try {
      const data = await healthApi.checkHealth()
      setResponse(data)
      setStatus("success")
      setLastChecked(new Date().toLocaleTimeString())
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Failed to connect to the server"
      )
      setStatus("error")
      setLastChecked(new Date().toLocaleTimeString())
    }
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 text-foreground">
      <div className="flex w-full max-w-md flex-col gap-6">
        {/* Welcome Section */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            Project Ready
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Damra Admin App</h1>
          <p className="text-sm text-muted-foreground">
            A state-of-the-art admin interface connected to your secure
            authentication services.
          </p>
        </div>

        {/* Health Checker Card */}
        <Card className="overflow-hidden transition-all duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
                  <Activity className="size-5 animate-pulse text-emerald-500 dark:text-emerald-400" />
                  API Health Status
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Verify real-time status of the backend API
                </CardDescription>
              </div>

              {status === "success" && <Badge variant="success">Online</Badge>}
              {status === "error" && (
                <Badge variant="destructive">Offline</Badge>
              )}
              {status === "idle" && <Badge variant="outline">Unchecked</Badge>}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Status Display */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 transition-all duration-300">
              {status === "idle" && (
                <div className="flex flex-col items-center justify-center space-y-2 py-6 text-center text-muted-foreground">
                  <Activity className="size-8 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    No status data available yet. Run a check to fetch.
                  </p>
                </div>
              )}

              {status === "loading" && (
                <div className="flex flex-col items-center justify-center space-y-3 py-6 text-center">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="animate-pulse text-xs text-muted-foreground">
                    Contacting backend services...
                  </p>
                </div>
              )}

              {status === "success" && response && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-5 shrink-0" />
                    <span className="text-sm font-semibold">
                      Connection Successful
                    </span>
                  </div>
                  <div className="space-y-1.5 rounded-lg border border-border bg-card p-3 font-mono text-xs text-foreground">
                    <div>
                      <span className="text-muted-foreground">endpoint:</span>{" "}
                      /api/health
                    </div>
                    <div>
                      <span className="text-muted-foreground">response:</span>{" "}
                      {JSON.stringify(response)}
                    </div>
                    {lastChecked && (
                      <div>
                        <span className="text-muted-foreground">
                          timestamp:
                        </span>{" "}
                        {lastChecked}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {status === "error" && error && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 text-destructive">
                    <AlertTriangle className="size-5 shrink-0" />
                    <span className="text-sm font-semibold">
                      Connection Error
                    </span>
                  </div>
                  <div className="space-y-1.5 rounded-lg border border-border bg-card p-3 font-mono text-xs text-foreground">
                    <div className="text-destructive">
                      <span className="text-muted-foreground">error:</span>{" "}
                      {error}
                    </div>
                    {lastChecked && (
                      <div>
                        <span className="text-muted-foreground">
                          failed at:
                        </span>{" "}
                        {lastChecked}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Trigger Button */}
            <Button
              onClick={checkHealth}
              disabled={status === "loading"}
              className="group relative h-11 w-full overflow-hidden bg-primary text-base font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <div className="absolute inset-0 h-full w-full -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />

              <span className="relative flex items-center justify-center gap-2">
                {status === "loading" ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <RefreshCw className="h-5 w-5 transition-transform duration-500 group-hover:rotate-180" />
                )}
                {status === "idle"
                  ? "Verify API Connection"
                  : "Run Diagnostics Again"}
              </span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
