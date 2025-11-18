'use client'

import { ScrollArea } from "@/components/ui/scroll-area"
import { useBacklogs } from "@/hooks/backlog/useBacklogs"
import { BacklogSummary, BacklogStatus } from "@/types/backlog"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Plus, List, LayoutGrid, Table as TableIcon } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { CreateBacklogSheet } from "@/components/backlog/CreateBacklogSheet"
import { BacklogListView } from "@/components/backlog/BacklogListView"
import { BacklogKanbanView } from "@/components/backlog/BacklogKanbanView"
import { BacklogTableView } from "@/components/backlog/BacklogTableView"
import { useUpdateBacklog } from "@/hooks/backlog/useUpdateBacklog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  
  const { data: backlogs } = useBacklogs(workspaceId, projectId)
  const updateBacklogMutation = useUpdateBacklog(workspaceId || '', projectId || '')
  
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


  if (!projectId) return <div> select project </div>

  return (
    <>
      <div className="h-full w-full flex flex-col">
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-4 flex items-center justify-between">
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
        </div>
        <ScrollArea className="flex-1 px-6 py-6">
          {backlogs && backlogs.length > 0 ? (
            viewMode === 'list' ? (
              <BacklogListView
                backlogs={backlogs}
                onStatusChange={handleStatusChange}
                onItemClick={handleBacklogClick}
                selectedBacklogId={selectedBacklogId}
              />
            ) : viewMode === 'kanban' ? (
              <BacklogKanbanView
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
        </ScrollArea>
      </div>

      <ResizableSheet open={!!selectedBacklog} onOpenChange={(open) => !open && handleClose()}>
        <ResizableSheetContent
          side="right"
          defaultWidth={500}
          minWidth={350}
          maxWidth={1200}
          className="p-0"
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
        <CreateBacklogSheet
          open={isCreateSheetOpen}
          onOpenChange={setIsCreateSheetOpen}
          workspaceId={workspaceId}
          projectId={projectId}
        />
      )}
    </>
  )
}

export default Page