import type { Meta, StoryObj } from "@storybook/react-vite"
import { Coins, Plus, Users } from "lucide-react"
import { expect, fn } from "storybook/test"

import { Avatar } from "./avatar"
import { Button } from "./button"
import { Card, CardContent } from "./card"
import { PageHeader } from "./page-header"
import { ActiveBadge } from "./shared/StatusBadge"
import { DescriptionItem, DescriptionList } from "./shared/DescriptionList"
import { EmptyState } from "./shared/EmptyState"
import { StatCard, StatGrid } from "./shared/StatCard"
import { Skeleton } from "./skeleton"
import { Spinner } from "./spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"

const meta = {
  title: "Components/Display/Display",
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ListPageHeader: Story = {
  render: () => (
    <PageHeader
      title="Schools"
      description="Schools students can pick when they sign up."
    >
      <Button>
        <Plus />
        Add school
      </Button>
    </PageHeader>
  ),
}

export const DetailPageHeader: Story = {
  render: () => (
    <PageHeader
      back={{ to: "/dashboard/exams", label: "Exams" }}
      title="គណិតវិទ្យា ថ្នាក់ទី១២ ឆមាសទី១"
      meta={
        <>
          <ActiveBadge active />
          <span>12 Jan 2027, 08:00</span>
          <span>90 minutes</span>
        </>
      }
    >
      <Button variant="secondary">Edit</Button>
      <Button>Publish results</Button>
    </PageHeader>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Exams" })).toBeVisible()
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible()
  },
}

export const Stats: Story = {
  render: () => (
    <StatGrid>
      <StatCard label="Registered" value="48" icon={Users} />
      <StatCard label="Submitted" value="36" hint="75% of registered" />
      <StatCard label="Coins out" value="12,400" icon={Coins} />
      <StatCard
        label="Mismatches"
        value="2"
        tone="destructive"
        hint="Balance differs from the ledger"
      />
      <StatCard label="Average score" value="" loading />
    </StatGrid>
  ),
}

export const Details: Story = {
  parameters: { surface: "card" },
  render: () => (
    <DescriptionList columns={3}>
      <DescriptionItem label="Full name">ចាន់ សុភា</DescriptionItem>
      <DescriptionItem label="Email">sophea@example.com</DescriptionItem>
      <DescriptionItem label="Phone" />
      <DescriptionItem label="Grade">Grade 12</DescriptionItem>
    </DescriptionList>
  ),
}

/** `line` switches what the page shows. Counts help people choose. */
export const PageTabs: Story = {
  render: () => (
    <Tabs defaultValue="pending">
      <TabsList>
        <TabsTrigger value="pending" count={12}>
          Pending
        </TabsTrigger>
        <TabsTrigger value="approved" count={340}>
          Approved
        </TabsTrigger>
        <TabsTrigger value="rejected" count={8}>
          Rejected
        </TabsTrigger>
        <TabsTrigger value="all">All</TabsTrigger>
      </TabsList>
      <TabsContent value="pending">Pending requests</TabsContent>
      <TabsContent value="approved">Approved requests</TabsContent>
      <TabsContent value="rejected">Rejected requests</TabsContent>
      <TabsContent value="all">All requests</TabsContent>
    </Tabs>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole("tab", { name: /Pending/ }).focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(canvas.getByRole("tab", { name: /Approved/ })).toHaveFocus()
    await expect(canvas.getByText("Approved requests")).toBeVisible()
  },
}

/** `segmented` picks a mode inside a form or panel. */
export const ModeTabs: Story = {
  parameters: { surface: "card" },
  render: () => (
    <Tabs defaultValue="file">
      <TabsList variant="segmented">
        <TabsTrigger value="file">Upload a file</TabsTrigger>
        <TabsTrigger value="text">Paste text</TabsTrigger>
      </TabsList>
      <TabsContent value="file">Drop a JSON file here.</TabsContent>
      <TabsContent value="text">Paste the questions here.</TabsContent>
    </Tabs>
  ),
}

/** Say why it is empty and offer the next step. */
export const EmptyStates: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <EmptyState
          title="No contests yet"
          description="Contests you create show up here."
          actionLabel="Create contest"
          onAction={fn()}
        />
      </Card>
      <Card>
        <EmptyState variant="search" searchQuery="algebra" onClear={fn()} />
      </Card>
      <Card>
        <EmptyState variant="filter" onClear={fn()} />
      </Card>
      <Card>
        <EmptyState variant="error" onAction={fn()} />
      </Card>
    </div>
  ),
}

/** Skeletons for content that has a known shape; a spinner inside buttons only. */
export const LoadingStates: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardContent className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Spinner />
      </CardContent>
    </Card>
  ),
}

export const Person: Story = {
  parameters: { surface: "card" },
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Sophea Chan" />
      <div>
        <p className="text-sm font-medium">Sophea Chan</p>
        <p className="text-xs text-muted-foreground">sophea@example.com</p>
      </div>
    </div>
  ),
}
