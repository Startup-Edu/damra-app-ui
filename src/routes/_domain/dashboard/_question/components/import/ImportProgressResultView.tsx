import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from "lucide-react"

interface ImportProgressResultViewProps {
  step: "importing" | "result"
  totalSubmitted: number
  importedCount: number
  skippedCount: number
  serverMessage: string
  onDone: () => void
  onReset: () => void
}

export function ImportProgressResultView({
  step,
  totalSubmitted,
  importedCount,
  skippedCount,
  serverMessage,
  onDone,
  onReset,
}: ImportProgressResultViewProps) {
  if (step === "importing") {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center space-y-4 py-16 text-center">
        <div className="relative flex items-center justify-center">
          <div className="size-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <Loader2 className="absolute size-6 animate-pulse text-primary" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-foreground">
            Importing Questions...
          </h3>
          <p className="max-w-sm text-xs text-muted-foreground">
            Verifying question hashes, checking database uniqueness, and
            creating records. Please wait.
          </p>
        </div>
      </div>
    )
  }

  // step === 'result'
  const isAllDuplicates = importedCount === 0
  const isPartial = importedCount > 0 && skippedCount > 0

  return (
    <div className="animate-fade-in space-y-6">
      {/* Hero Status Banner */}
      <div className="space-y-2 text-center">
        {isAllDuplicates ? (
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
            <AlertTriangle className="size-7" />
          </div>
        ) : (
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
            <CheckCircle2 className="size-7" />
          </div>
        )}

        <h3 className="text-base font-bold text-foreground">
          {isAllDuplicates
            ? "No New Questions Imported"
            : isPartial
              ? "Import Completed with Skipped Duplicates"
              : "Questions Imported Successfully!"}
        </h3>

        <p className="mx-auto max-w-md text-xs text-muted-foreground">
          {serverMessage ||
            (isAllDuplicates
              ? "All submitted candidates already exist in the database or contain duplicate entries."
              : `Successfully added ${importedCount} unique question(s) to the repository database.`)}
        </p>
      </div>

      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* Total Submitted */}
        <Card className="border-border bg-muted/40 text-center shadow-none">
          <CardContent className="p-4">
            <span className="mb-1 block text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
              Total Submitted
            </span>
            <span className="text-xl font-extrabold text-foreground">
              {totalSubmitted}
            </span>
          </CardContent>
        </Card>

        {/* Successfully Imported */}
        <Card className="border-emerald-500/20 bg-emerald-500/5 text-center shadow-none">
          <CardContent className="p-4">
            <span className="mb-1 block text-[10px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
              Imported
            </span>
            <div className="flex items-center justify-center gap-1">
              <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {importedCount}
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        {/* Duplicates Skipped */}
        <Card className="border-amber-500/20 bg-amber-500/5 text-center shadow-none">
          <CardContent className="p-4">
            <span className="mb-1 block text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
              Duplicates Skipped
            </span>
            <div className="flex items-center justify-center gap-1">
              <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                {skippedCount}
              </span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* API Feedback Banner */}
      <Alert variant="default" className="bg-background py-3 text-xs">
        <AlertDescription className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Server Log:{" "}
            <span className="font-semibold text-foreground">
              {serverMessage}
            </span>
          </span>
          <Badge
            variant={importedCount > 0 ? "success" : "warning"}
            className="text-[10px]"
          >
            Status 201
          </Badge>
        </AlertDescription>
      </Alert>

      {/* Action Footer Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          className="h-9 gap-1.5 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Import More Questions
        </Button>

        <Button type="button" onClick={onDone} className="h-9 gap-1.5 text-xs">
          Done & Close <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}
