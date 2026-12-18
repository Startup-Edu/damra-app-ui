import { Download, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DescriptionItem,
  DescriptionList,
  EmptyState,
  StatCard,
  StatGrid,
  StatusBadge,
  type StatusMap,
} from "@/components/ui/shared"

// Next to the feature: what each status is called, and its tone.
const STATUS: StatusMap<"DRAFT" | "LIVE" | "ENDED"> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  LIVE: { label: "Live now", variant: "warning" },
  ENDED: { label: "Ended", variant: "success" },
}

export function DetailPage() {
  return (
    <>
      <PageHeader
        back={{ to: "/dashboard/contests", label: "Contests" }}
        title="Phnom Penh Maths Contest"
        meta={
          <>
            <StatusBadge status="ENDED" map={STATUS} />
            <span>12 Jan 2027, 08:00</span>
            <span>20 questions</span>
          </>
        }
      >
        <Button variant="secondary">
          <Download /> Export CSV
        </Button>
        <Button>
          <Pencil /> Edit contest
        </Button>
      </PageHeader>

      {/* In a route, keep the open tab in the URL so it survives a refresh. */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="players" count={48}>
            Players
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <StatGrid>
            <StatCard label="Registered" value="48" />
            <StatCard label="Finished" value="36" hint="75% of registered" />
            <StatCard label="Average score" value="14.2 / 20" />
          </StatGrid>
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList columns={3}>
                <DescriptionItem label="School">
                  Preah Sisowath High School
                </DescriptionItem>
                <DescriptionItem label="Entry fee">50 coins</DescriptionItem>
                <DescriptionItem label="Prize">{null}</DescriptionItem>
              </DescriptionList>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="players">
          <Card>
            <EmptyState
              title="Players go here"
              description="Use a toolbar and a table, as on a list page."
            />
          </Card>
        </TabsContent>
      </Tabs>
    </>
  )
}
