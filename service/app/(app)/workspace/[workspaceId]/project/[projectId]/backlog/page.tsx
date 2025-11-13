'use client'

import { Item, ItemContent } from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useBacklogs } from "@/hooks/backlog/useBacklogs"
import { BacklogSummary } from "@/types/backlog"
import { useParams } from "next/navigation"
import { useState, useRef, useEffect } from "react"
import { X, Plus } from 'lucide-react'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { ImperativePanelHandle } from 'react-resizable-panels'
import { Button } from "@/components/ui/button"
import { CreateBacklogSheet } from "@/components/backlog/CreateBacklogSheet"


const BacklogItem = ({ 
  backlog, 
  isSelected, 
  onClick 
}: { 
  backlog: BacklogSummary
  isSelected: boolean
  onClick: () => void 
}) => {
  return (
    <Item asChild>
      <ItemContent 
        onClick={onClick}
        className={`cursor-pointer transition ${
          isSelected ? 'bg-blue-50 border-blue-300' : ''
        }`}
      >
        {backlog.title}
      </ItemContent>
    </Item>
  )
}

const Page = () => {
  const [selectedBacklogId, setSelectedBacklogId] = useState<number | null>(null)
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)
  const sidebarRef = useRef<ImperativePanelHandle>(null)
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  
  const { data: backlogs } = useBacklogs(workspaceId, projectId)
  
  const selectedBacklog = backlogs?.find(b => b.id === selectedBacklogId)

  const handleBacklogClick = (backlogId: number) => {
    setSelectedBacklogId(backlogId)
  }

  const handleClose = () => {
    setSelectedBacklogId(null)
  }

  useEffect(() => {
    if (sidebarRef.current) {
      if (selectedBacklog) {
        // 사이드바 열기 (40%로 확장)
        sidebarRef.current.resize(40)
      } else {
        // 사이드바 닫기 (0%로 축소)
        sidebarRef.current.resize(0)
      }
    }
  }, [selectedBacklog])


  if (!projectId) return <div> select project </div>

  return (
    <>
      <ResizablePanelGroup direction="horizontal" className="h-full w-full">
        {/* 왼쪽 백로그 리스트 */}
        <ResizablePanel defaultSize={100} minSize={30}>
          <div className="h-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold">백로그</h1>
              <Button onClick={() => setIsCreateSheetOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                백로그 생성
              </Button>
            </div>
            <ScrollArea className="h-[calc(100vh-200px)]">
              {backlogs && backlogs.length > 0 ? (
                <div className="space-y-2">
                  {backlogs.map((backlog) => (
                    <BacklogItem
                      key={backlog.id}
                      backlog={backlog}
                      isSelected={selectedBacklog?.id === backlog.id}
                      onClick={() => handleBacklogClick(backlog.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  처리할 백로그가 없어요
                </div>
              )}
            </ScrollArea>
          </div>
        </ResizablePanel>

      <ResizableHandle className={selectedBacklog ? '' : 'hidden'} />
      <ResizablePanel
        ref={sidebarRef}
        defaultSize={0}
        minSize={0}
        maxSize={70}
        collapsible
        collapsedSize={0}
      >
        <div 
          className={`h-full bg-white border-l shadow-lg flex flex-col overflow-hidden transition-all duration-300 ${
            selectedBacklog 
              ? 'opacity-100 translate-x-0' 
              : 'opacity-0 translate-x-8 pointer-events-none'
          }`}
        >
          {selectedBacklog && (
            <>
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-2xl font-bold">{selectedBacklog.title}</h2>
                <button
                  onClick={handleClose}
                  className="p-1 hover:bg-gray-100 rounded transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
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
              </div>
            </>
          )}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
    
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