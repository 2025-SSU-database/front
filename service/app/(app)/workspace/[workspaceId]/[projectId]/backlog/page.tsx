'use client'

import { ScrollArea } from "@/components/ui/scroll-area"
import { useBacklogs } from "@/hooks/backlog/useBacklogs"
import { BacklogStatus } from "@/types/backlog"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Plus, List, Table as TableIcon, LayoutGrid, RefreshCw } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from "@/components/ui/button"
import { CreateBacklogDialog } from "@/components/backlog/CreateBacklogDialog"
import { CreateSprintDialog } from "@/components/sprint/CreateSprintDialog"
import { BacklogListView } from "@/components/backlog/BacklogListView"
import { BacklogKanbanView } from "@/components/backlog/BacklogKanbanView"
import { BacklogTableView } from "@/components/backlog/BacklogTableView"
import { useUpdateBacklog } from "@/hooks/backlog/useUpdateBacklog"
import { useSprints } from "@/hooks/sprint/useSprints"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ResizableSheet,
  ResizableSheetContent,
  ResizableSheetHeader,
  ResizableSheetTitle,
} from "@/components/ui/resizable-sheet"

type ViewMode = 'list' | 'kanban' | 'table'

const Page = () => {
  const [selectedBacklogId, setSelectedBacklogId] = useState<number | null>(null)
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)
  const [isCreateSprintOpen, setIsCreateSprintOpen] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  const queryClient = useQueryClient()
  
  const { data: backlogs } = useBacklogs(workspaceId, projectId)
  const updateBacklogMutation = useUpdateBacklog(workspaceId || '', projectId || '')
  const { data: sprints } = useSprints(workspaceId || '', projectId || '')
  
  const selectedBacklog = backlogs?.find(b => b.id === selectedBacklogId)

  const handleBacklogClick = (backlogId: number) => {
    setSelectedBacklogId(backlogId)
  }

  const handleClose = () => {
    setSelectedBacklogId(null)
  }

  const handleStatusChange = (backlogId: number, newStatus: BacklogStatus) => {
    updateBacklogMutation.mutate({
      id: backlogId,
      status: newStatus,
    })
  }

  const handleSprintChange = (backlogId: number, sprintId: string) => {
    const sprintIdNum = sprintId === 'none' ? undefined : Number.parseInt(sprintId)
    updateBacklogMutation.mutate({
      id: backlogId,
      sprintId: sprintIdNum,
    })
  }

  const handleRefresh = async () => {
    if (!workspaceId || !projectId) return
    
    setIsRefreshing(true)
    try {
      // 백로그와 스프린트 쿼리 무효화하여 새로고침
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['backlogs', workspaceId, projectId] }),
        queryClient.invalidateQueries({ queryKey: ['sprints', workspaceId, projectId] }),
      ])
    } finally {
      setIsRefreshing(false)
    }
  }


  if (!projectId) return <div> select project </div>

  return (
    <>
      <div className="h-full w-full flex flex-col">
        <div className="sticky top-0 z-10 bg-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
              <TabsList>
                <TabsTrigger value="list">
                  <List className="w-4 h-4 mr-2" />
                  리스트
                </TabsTrigger>
                <TabsTrigger value="kanban">
                  <LayoutGrid className="w-4 h-4 mr-2" />
                  칸반
                </TabsTrigger>
                <TabsTrigger value="table">
                  <TableIcon className="w-4 h-4 mr-2" />
                  테이블
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button onClick={() => setIsCreateSheetOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              백로그 생성
            </Button>
          </div>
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
        <div className="flex-1 overflow-hidden">
          {viewMode === 'kanban' ? (
            <div className="h-full w-full">
              <BacklogKanbanView
                backlogs={backlogs || []}
                onStatusChange={handleStatusChange}
                onItemClick={handleBacklogClick}
                selectedBacklogId={selectedBacklogId}
              />
            </div>
          ) : (
            <ScrollArea className="h-full w-full">
              <div className="h-full px-6 py-6">
                {backlogs && backlogs.length > 0 ? (
                  viewMode === 'list' ? (
                    <BacklogListView
                      backlogs={backlogs}
                      onStatusChange={handleStatusChange}
                      onItemClick={handleBacklogClick}
                      selectedBacklogId={selectedBacklogId}
                    />
                  ) : (
                    <BacklogTableView
                      backlogs={backlogs}
                      onStatusChange={handleStatusChange}
                      onItemClick={handleBacklogClick}
                      selectedBacklogId={selectedBacklogId}
                    />
                  )
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    처리할 백로그가 없어요
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      <ResizableSheet open={!!selectedBacklog} onOpenChange={(open) => !open && handleClose()}>
        <ResizableSheetContent
          side="right"
          defaultWidth={500}
          minWidth={350}
          maxWidth={1200}
          className="p-0 bg-white"
        >
          {selectedBacklog && (
            <>
              <ResizableSheetHeader className="border-b px-6 py-4">
                <ResizableSheetTitle className="text-2xl font-bold">
                  {selectedBacklog.title}
                </ResizableSheetTitle>
              </ResizableSheetHeader>

              <ScrollArea className="flex-1">
                <div className="p-6 space-y-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <div className="mt-2">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {selectedBacklog.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Priority</label>
                    <p className="mt-1">{selectedBacklog.priority}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500 mb-2 block">Sprint</label>
                    <div className="flex gap-2">
                      <Select
                        value={selectedBacklog.sprintId && selectedBacklog.sprintId > 0 ? selectedBacklog.sprintId.toString() : 'none'}
                        onValueChange={(value) => handleSprintChange(selectedBacklog.id, value)}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="스프린트를 선택하세요" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">할당 안 함</SelectItem>
                          {sprints?.map((sprint) => (
                            <SelectItem key={sprint.id} value={sprint.id.toString()}>
                              {sprint.name} (Sprint {sprint.sprintNumber})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsCreateSprintOpen(true)}
                        className="shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Created By</label>
                    <p className="mt-1">{selectedBacklog.createdBy.name || 'Empty'}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">Updated At</label>
                    <p className="mt-1">{selectedBacklog.updatedAt}</p>
                  </div>

                  <button className="text-sm text-blue-600 hover:text-blue-800">
                    + Add a property
                  </button>

                  <div className="pt-6 border-t">
                    <label className="text-sm font-medium text-gray-500 block mb-2">
                      Comments
                    </label>
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </ResizableSheetContent>
      </ResizableSheet>
    
      {workspaceId && projectId && (
        <>
          <CreateBacklogDialog
            open={isCreateSheetOpen}
            onOpenChange={setIsCreateSheetOpen}
            workspaceId={workspaceId}
            projectId={projectId}
          />
          <CreateSprintDialog
            open={isCreateSprintOpen}
            onOpenChange={setIsCreateSprintOpen}
            workspaceId={workspaceId}
            projectId={projectId}
          />
        </>
      )}
    </>
  )
}

export default Page