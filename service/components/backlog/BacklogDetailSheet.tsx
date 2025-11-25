'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { useBacklog } from '@/hooks/backlog/useBacklog'
import { BacklogStatusType, BacklogStatus } from '@/types/backlog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'

interface BacklogDetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  projectId: string
  backlogId: number | null
}

const statusConfig: Record<BacklogStatus, { label: string; color: string }> = {
  [BacklogStatusType.TODO]: { label: '할 일', color: 'bg-gray-100 text-gray-800' },
  [BacklogStatusType.IN_PROGRESS]: { label: '진행 중', color: 'bg-blue-100 text-blue-800' },
  [BacklogStatusType.IN_REVIEW]: { label: '검토 중', color: 'bg-yellow-100 text-yellow-800' },
  [BacklogStatusType.DONE]: { label: '완료', color: 'bg-green-100 text-green-800' },
  [BacklogStatusType.ARCHIVED]: { label: '보관됨', color: 'bg-gray-200 text-gray-600' },
}

export function BacklogDetailSheet({
  open,
  onOpenChange,
  workspaceId,
  projectId,
  backlogId,
}: BacklogDetailSheetProps) {
  const { data: backlog, isLoading } = useBacklog(
    workspaceId,
    projectId,
    backlogId ? backlogId.toString() : ''
  )

  if (!backlogId) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[600px] w-full">
        <SheetHeader className="mb-6">
          <SheetTitle>백로그 상세</SheetTitle>
          <SheetDescription>
            백로그의 상세 정보를 확인하고 관리합니다.
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : backlog ? (
          <ScrollArea className="h-[calc(100vh-120px)] pr-4">
            <div className="space-y-6">
              {/* Header Info */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[backlog.status]?.color}`}>
                    {statusConfig[backlog.status]?.label || backlog.status}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    우선순위: {backlog.priority}
                  </div>
                </div>
                <h2 className="text-2xl font-bold">{backlog.title}</h2>
              </div>

              <Separator />

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground">설명</h3>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">
                  {backlog.description || '설명이 없습니다.'}
                </div>
              </div>

              <Separator />

              {/* Meta Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground">담당자</h3>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={backlog.assignee?.image || undefined} />
                      <AvatarFallback className="text-[10px]">
                        {backlog.assignee?.name?.slice(0, 2) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">
                      {backlog.assignee?.name || '미할당'}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground">생성자</h3>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={backlog.createdBy?.image || undefined} />
                      <AvatarFallback className="text-[10px]">
                        {backlog.createdBy?.name?.slice(0, 2) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">
                      {backlog.createdBy?.name || '알 수 없음'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 text-xs text-muted-foreground">
                <div>
                  생성일: {new Date(backlog.createdAt).toLocaleDateString()}
                </div>
                <div>
                  수정일: {new Date(backlog.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </ScrollArea>
        ) : (
          <div className="flex items-center justify-center h-40 text-muted-foreground">
            백로그를 찾을 수 없습니다.
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
