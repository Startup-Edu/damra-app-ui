import { Download, LogOut, RefreshCw, User } from "lucide-react"
import { ActionButton } from "@/components/ui/action-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

/**
 * Real components, so it shows what the rest of the dashboard looks like. It
 * needs no props: preferences are set on <html> and reach everything.
 */
export function PreferencesPreview() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview</CardTitle>
        <CardDescription>
          Try things here. Nothing in this card is saved.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold">
              Grade 12 exam · ប្រឡងថ្នាក់ទី១២
            </p>
            <Badge variant="success">Published</Badge>
          </div>
          <p>Choose the right answer for each question.</p>
          <p>ជ្រើសរើសចម្លើយត្រឹមត្រូវសម្រាប់សំណួរនីមួយៗ។</p>
          <p className="text-muted-foreground tabular-nums">
            1,204 students · ១,២០៤ · 98.7%
          </p>
        </div>

        <FieldGroup>
          <Field label="School name">
            <Input defaultValue="Preah Sisowath" />
          </Field>
          <Field label="Grade">
            <Select defaultValue="12">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">Grade 10</SelectItem>
                <SelectItem value="11">Grade 11</SelectItem>
                <SelectItem value="12">Grade 12</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        <Field label="Show results to students" orientation="horizontal">
          <Switch defaultChecked />
        </Field>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <Tabs defaultValue="week">
            <TabsList variant="segmented" aria-label="Period">
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
            </TabsList>
          </Tabs>
          {/* A picture of an open menu; the real one only opens on a click. */}
          <div
            aria-hidden
            className="w-44 rounded-lg bg-popover p-1 text-popover-foreground shadow-md [&_svg]:size-4"
          >
            <div className="flex min-h-9 items-center gap-2 rounded-lg-inner bg-accent px-2.5">
              <User />
              My profile
            </div>
            <div className="flex min-h-9 items-center gap-2 rounded-lg-inner px-2.5 text-destructive">
              <LogOut />
              Log out
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary">Cancel</Button>
          <Button variant="destructive">Delete</Button>
          <div className="ml-auto flex gap-1">
            <ActionButton actionType="view" />
            <ActionButton actionType="edit" />
            <ActionButton actionType="delete" />
            <ActionButton
              actionType="info"
              icon={Download}
              tooltip="Download"
            />
            <ActionButton
              actionType="info"
              icon={RefreshCw}
              tooltip="Refresh"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
