'use client'

import { useSprints } from "@/hooks/sprint/useSprints"
import { useBacklogs } from "@/hooks/backlog/useBacklogs"
import { useParams } from "next/navigation"
import { useMemo, useState } from "react"
import { useQueryClient } from '@tanstack/react-query'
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
import { BacklogSummary } from "@/types/backlog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, RefreshCw } from "lucide-react"
import { useUpdateBacklog } from "@/hooks/backlog/useUpdateBacklog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { CreateSprintDialog } from "@/components/sprint/CreateSprintDialog"
import { CreateBacklogDialog } from "@/components/backlog/CreateBacklogDialog"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BacklogDetailSheet } from "@/components/backlog/BacklogDetailSheet"

const Page = () => {
  const { workspaceId, projectId } = useParams<{ workspaceId: string, projectId: string }>()
  const queryClient = useQueryClient()
  const { data: sprints } = useSprints(workspaceId, projectId)
  const { data: backlogs } = useBacklogs(workspaceId, projectId)
  const [range, setRange] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [isCreateSprintOpen, setIsCreateSprintOpen] = useState(false)
  const [isCreateBacklogOpen, setIsCreateBacklogOpen] = useState(false)
  const [selectedSprintId, setSelectedSprintId] = useState<number | null>(null)
  const [selectedBacklogId, setSelectedBacklogId] = useState<number | null>(null)
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null)
  const [hoveredSprintId, setHoveredSprintId] = useState<number | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)
  const updateBacklogMutation = useUpdateBacklog(workspaceId || '', projectId || '')

  // Convert backlogs to Gantt features - use actual backlog dates if available, otherwise use sprint dates
  const ganttFeatures = useMemo<GanttFeature[]>(() => {
    if (!backlogs || !sprints) return []

    return backlogs
      .filter((backlog) => backlog.sprintId)
      .flatMap((backlog) => {
        const sprint = sprints.find((s: Sprint) => s.id === backlog.sprintId)
        if (!sprint) return []

        // Use sprint dates for now, but could be extended to use backlog-specific dates
        return [{
          id: backlog.id,
          title: backlog.title,
          startAt: new Date(sprint.startDate),
          endAt: new Date(sprint.endDate),
          status: backlog.status,
          priority: backlog.priority,
          sprintId: sprint.id,
        }]
      })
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
    setSelectedBacklogId(id)
  }

  const handleCreateBacklog = (sprintId?: number) => {
    setSelectedSprintId(sprintId || null)
    setIsCreateBacklogOpen(true)
  }

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    if (range === 'daily') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    } else if (range === 'weekly') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 14 : -14))
    } else {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1))
    }
    setCurrentDate(newDate)
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const handleColumnHover = (columnIndex: number | null, date: Date | null) => {
    setHoveredDate(date)
  }

  const handleRowHover = (sprintId: number | null) => {
    setHoveredSprintId(sprintId)
  }

  const handleTimelineClick = (date: Date, sprintId: number) => {
    setSelectedSprintId(sprintId)
    setIsCreateBacklogOpen(true)
  }

  const handleRefresh = async () => {
    if (!workspaceId || !projectId) return
    
    setIsRefreshing(true)
    try {
      // 스프린트와 백로그 쿼리 무효화하여 새로고침
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['sprints', workspaceId, projectId] }),
        queryClient.invalidateQueries({ queryKey: ['backlogs', workspaceId, projectId] }),
      ])
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between flex-shrink-0 px-6 py-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">스프린트</h1>
          <Button onClick={() => setIsCreateSprintOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            스프린트 생성
          </Button>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateDate('prev')}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              오늘
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateDate('next')}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Select value={range} onValueChange={(v) => setRange(v as 'daily' | 'weekly' | 'monthly')}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">일별</SelectItem>
                <SelectItem value="weekly">주별</SelectItem>
                <SelectItem value="monthly">월별</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              새로고침
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-white min-h-0">
        <GanttProvider
          features={ganttFeatures}
          range={range}
          onMoveFeature={handleMoveFeature}
          className="h-full"
          columnWidth={range === 'daily' ? 80 : range === 'weekly' ? 150 : 200}
        >
          <GanttSidebar>
            <ScrollArea className="h-full" id="gantt-sidebar-scroll">
              {sprints?.map((sprint: Sprint) => {
                const features = featuresBySprint[sprint.id] || []
                return (
                  <GanttSidebarGroup key={sprint.id} name={sprint.name}>
                    <div className="px-4 py-2 border-b">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-xs"
                        onClick={() => handleCreateBacklog(sprint.id)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        백로그 추가
                      </Button>
                    </div>
                    {features.map((feature) => (
                      <GanttSidebarItem
                        key={feature.id}
                        feature={feature}
                        onSelectItem={handleSelectFeature}
                      />
                    ))}
                    {features.length === 0 && (
                      <div className="px-4 py-2 text-sm text-muted-foreground" style={{ height: 40 }}>
                        백로그 없음
                      </div>
                    )}
                  </GanttSidebarGroup>
                )
              })}
            </ScrollArea>
          </GanttSidebar>
          <GanttTimeline>
            <div className="relative" style={{ minWidth: 'max-content' }}>
              <GanttHeader onColumnHover={handleColumnHover} />
              <GanttFeatureList>
                {sprints?.map((sprint: Sprint) => {
                  const features = featuresBySprint[sprint.id] || []
                  // 스프린트 행에 hover하고 날짜가 hover되어 있으면 버튼 표시
                  const isHovered = hoveredSprintId === sprint.id && hoveredDate !== null
                  // 날짜가 해당 스프린트 범위 안에 있는지 확인
                  const isDateInSprint = hoveredDate ? (() => {
                    const sprintStart = new Date(sprint.startDate)
                    const sprintEnd = new Date(sprint.endDate)
                    return hoveredDate >= sprintStart && hoveredDate <= sprintEnd
                  })() : false
                  // 스프린트 행에 hover하고, 날짜가 해당 스프린트 범위 안에 있으면 버튼 표시
                  const showAddButton = isHovered && isDateInSprint

                  // 사이드바 그룹 높이 계산: 헤더(약 40px) + 버튼 영역(약 40px) = 80px
                  // 타임라인 그룹에 헤더+버튼 영역 높이만큼 패딩을 추가하여 정렬
                  const headerHeight = 40 // 헤더 높이 (px-4 py-2)
                  const buttonAreaHeight = 40 // 버튼 영역 높이 (px-4 py-2 border-b)
                  const totalOffsetHeight = headerHeight + buttonAreaHeight

                  return (
                    <GanttFeatureListGroup
                      key={sprint.id}
                      sprintId={sprint.id}
                      onRowHover={handleRowHover}
                      hoveredDate={hoveredDate}
                      showAddButton={showAddButton}
                      onAddClick={() => hoveredDate && handleTimelineClick(hoveredDate, sprint.id)}
                      addButtonContent={
                        <Button
                          size="sm"
                          variant="default"
                          className="h-6 px-2 text-xs shadow-md"
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          추가
                        </Button>
                      }
                      offsetHeight={totalOffsetHeight}
                      onRowClick={(date) => handleTimelineClick(date, sprint.id)}
                    >
                      {features.map((feature) => (
                        <div
                          key={feature.id}
                          className="relative"
                          style={{ height: 40 }}
                        >
                          <GanttFeatureItem
                            feature={feature}
                            onMove={handleMoveFeature}
                            onClick={() => handleSelectFeature(feature.id)}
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
                      {features.length === 0 && (
                        <div className="relative" style={{ height: 40 }} />
                      )}
                    </GanttFeatureListGroup>
                  )
                })}
              </GanttFeatureList>
              <GanttToday />
            </div>
          </GanttTimeline>
        </GanttProvider>
      </div>
      {
        workspaceId && projectId && (
          <>
            <CreateSprintDialog
              open={isCreateSprintOpen}
              onOpenChange={setIsCreateSprintOpen}
              workspaceId={workspaceId}
              projectId={projectId}
            />
            <CreateBacklogDialog
              open={isCreateBacklogOpen}
              onOpenChange={(open) => {
                setIsCreateBacklogOpen(open)
                if (!open) setSelectedSprintId(null)
              }}
              workspaceId={workspaceId}
              projectId={projectId}
              initialSprintId={selectedSprintId || undefined}
            />

            <BacklogDetailSheet
              open={!!selectedBacklogId}
              onOpenChange={(open) => !open && setSelectedBacklogId(null)}
              workspaceId={workspaceId}
              projectId={projectId}
              backlogId={selectedBacklogId}
            />
          </>
        )
      }
    </div >
  )
}

export default Page