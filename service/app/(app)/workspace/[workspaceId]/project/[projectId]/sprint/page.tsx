'use client'

import { useSprints } from "@/hooks/sprint/useSprints"
import { useBacklogs } from "@/hooks/backlog/useBacklogs"
import { useParams } from "next/navigation"
import { useMemo, useState } from "react"
import {
  GanttProvider,
  GanttSidebar,
  GanttSidebarGroup,
  GanttSidebarItem,
  GanttTimeline,
  GanttHeader,
  GanttFeatureList,
  GanttFeatureListGroup,
  GanttFeatureItem,
  GanttToday,
  GanttFeature,
} from "@/components/gantt/gantt"
import { Sprint } from "@/types/sprint"
import { Backlog, BacklogSummary } from "@/types/backlog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, List } from "lucide-react"
import { useUpdateBacklog } from "@/hooks/backlog/useUpdateBacklog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type ViewMode = 'list' | 'gantt'

const Page = () => {
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  const { data: sprints } = useSprints(workspaceId, projectId)
  const { data: backlogs } = useBacklogs(workspaceId, projectId)
  const [viewMode, setViewMode] = useState<ViewMode>('gantt')
  const [range, setRange] = useState<'daily' | 'weekly' | 'monthly'>('monthly')
  const updateBacklogMutation = useUpdateBacklog(workspaceId || '', projectId || '')

  // Convert backlogs to Gantt features
  const ganttFeatures = useMemo<GanttFeature[]>(() => {
    if (!backlogs || !sprints) return []

    return backlogs
      .filter((backlog) => backlog.sprintId)
      .map((backlog) => {
        const sprint = sprints.find((s: Sprint) => s.id === backlog.sprintId)
        if (!sprint) return null

        return {
          id: backlog.id,
          title: backlog.title,
          startAt: new Date(sprint.startDate),
          endAt: new Date(sprint.endDate),
          status: backlog.status,
          priority: backlog.priority,
          sprintId: sprint.id,
        }
      })
      .filter((f): f is GanttFeature => f !== null)
  }, [backlogs, sprints])

  // Group features by sprint
  const featuresBySprint = useMemo(() => {
    if (!sprints) return {}

    const grouped: Record<number, GanttFeature[]> = {}
    sprints.forEach((sprint: Sprint) => {
      grouped[sprint.id] = ganttFeatures.filter((f) => f.sprintId === sprint.id)
    })
    return grouped
  }, [ganttFeatures, sprints])

  const handleMoveFeature = (id: number, startAt: Date, endAt: Date) => {
    // Find the feature
    const feature = ganttFeatures.find((f) => f.id === id)
    if (!feature) return

    // Find sprint that matches the new dates
    const targetSprint = sprints?.find((sprint: Sprint) => {
      const sprintStart = new Date(sprint.startDate)
      const sprintEnd = new Date(sprint.endDate)
      return startAt >= sprintStart && endAt <= sprintEnd
    })

    if (targetSprint && targetSprint.id !== feature.sprintId) {
      updateBacklogMutation.mutate({
        id,
        sprintId: targetSprint.id,
      })
    }
  }

  const handleSelectFeature = (id: number) => {
    // Handle feature selection
    console.log('Selected feature:', id)
  }

  if (!projectId) return <div>select project</div>

  return (
    <div className="h-full w-full flex flex-col p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">스프린트</h1>
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
          <TabsList>
            <TabsTrigger value="gantt">
              <Calendar className="w-4 h-4 mr-2" />
              간트
            </TabsTrigger>
            <TabsTrigger value="list">
              <List className="w-4 h-4 mr-2" />
              리스트
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {viewMode === 'gantt' ? (
        <div className="flex-1 border rounded-lg overflow-hidden">
          <GanttProvider
            features={ganttFeatures}
            range={range}
            onMoveFeature={handleMoveFeature}
            className="h-full"
          >
            <GanttSidebar>
              <ScrollArea className="h-full">
                {sprints?.map((sprint: Sprint) => {
                  const features = featuresBySprint[sprint.id] || []
                  return (
                    <GanttSidebarGroup key={sprint.id} name={sprint.name}>
                      {features.map((feature) => (
                        <GanttSidebarItem
                          key={feature.id}
                          feature={feature}
                          onSelectItem={handleSelectFeature}
                        />
                      ))}
                      {features.length === 0 && (
                        <div className="px-4 py-2 text-sm text-muted-foreground">
                          백로그 없음
                        </div>
                      )}
                    </GanttSidebarGroup>
                  )
                })}
              </ScrollArea>
            </GanttSidebar>
            <GanttTimeline>
              <ScrollArea className="h-full">
                <div className="relative" style={{ minWidth: '100%' }}>
                  <GanttHeader />
                  <GanttFeatureList>
                    {sprints?.map((sprint: Sprint) => {
                      const features = featuresBySprint[sprint.id] || []
                      return (
                        <GanttFeatureListGroup key={sprint.id}>
                          {features.map((feature) => (
                            <div
                              key={feature.id}
                              className="relative"
                              style={{ height: 40 }}
                            >
                              <GanttFeatureItem
                                feature={feature}
                                onMove={handleMoveFeature}
                              >
                                <span className="text-xs truncate flex-1">
                                  {feature.title}
                                </span>
                                {backlogs?.find((b: BacklogSummary) => b.id === feature.id)
                                  ?.createdBy && (
                                  <Avatar className="h-4 w-4">
                                    <AvatarImage
                                      src={
                                        backlogs?.find((b: BacklogSummary) => b.id === feature.id)
                                          ?.createdBy.image || undefined
                                      }
                                    />
                                    <AvatarFallback className="text-[8px]">
                                      {backlogs
                                        ?.find((b: BacklogSummary) => b.id === feature.id)
                                        ?.createdBy.name?.slice(0, 2) || 'U'}
                                    </AvatarFallback>
                                  </Avatar>
                                )}
                              </GanttFeatureItem>
                            </div>
                          ))}
                        </GanttFeatureListGroup>
                      )
                    })}
                  </GanttFeatureList>
                  <GanttToday />
                </div>
              </ScrollArea>
            </GanttTimeline>
          </GanttProvider>
        </div>
      ) : (
        <div className="flex-1">
          <ScrollArea className="h-full">
            <div className="space-y-4">
              {sprints?.map((sprint: Sprint) => {
                const features = featuresBySprint[sprint.id] || []
                return (
                  <div key={sprint.id} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">{sprint.name}</h3>
                    <div className="text-sm text-muted-foreground mb-2">
                      {new Date(sprint.startDate).toLocaleDateString('ko-KR')} -{' '}
                      {new Date(sprint.endDate).toLocaleDateString('ko-KR')}
                    </div>
                    <div className="space-y-2">
                      {features.length > 0 ? (
                        features.map((feature) => (
                          <div key={feature.id} className="text-sm">
                            {feature.title}
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-muted-foreground">백로그 없음</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}

export default Page