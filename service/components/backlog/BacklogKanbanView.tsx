'use client'

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  useDroppable,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BacklogSummary, BacklogStatus, BacklogStatusType } from '@/types/backlog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GripVertical } from 'lucide-react'
// import { useState } from 'react'

interface BacklogKanbanViewProps {
  backlogs: BacklogSummary[]
  onStatusChange: (backlogId: number, newStatus: BacklogStatus) => void
  onItemClick?: (backlogId: number) => void
  selectedBacklogId?: number | null
}

const statusConfig: Record<BacklogStatus, { label: string; color: string }> = {
  [BacklogStatusType.TODO]: { label: '할 일', color: 'bg-gray-100 text-gray-800' },
  [BacklogStatusType.IN_PROGRESS]: { label: '진행 중', color: 'bg-blue-100 text-blue-800' },
  [BacklogStatusType.IN_REVIEW]: { label: '검토 중', color: 'bg-yellow-100 text-yellow-800' },
  [BacklogStatusType.DONE]: { label: '완료', color: 'bg-green-100 text-green-800' },
  [BacklogStatusType.ARCHIVED]: { label: '보관됨', color: 'bg-gray-200 text-gray-600' },
}

const statusOrder: BacklogStatus[] = [
  BacklogStatusType.TODO,
  BacklogStatusType.IN_PROGRESS,
  BacklogStatusType.IN_REVIEW,
  BacklogStatusType.DONE,
  BacklogStatusType.ARCHIVED,
]

const SortableKanbanItem = ({
  backlog,
  isSelected,
  onClick,
}: {
  backlog: BacklogSummary
  isSelected: boolean
  onClick: () => void
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: backlog.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        className={`mb-2 cursor-pointer transition hover:shadow-md ${
          isSelected ? 'ring-2 ring-blue-500' : ''
        } ${isDragging ? 'shadow-lg' : ''}`}
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded mt-1"
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex-1">
              <div className="font-medium mb-1">{backlog.title}</div>
              <div className="text-xs text-gray-500">
                Priority: {backlog.priority}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const KanbanColumn = ({
  status,
  backlogs,
  selectedBacklogId,
  onItemClick,
}: {
  status: BacklogStatus
  backlogs: BacklogSummary[]
  selectedBacklogId?: number | null
  onItemClick?: (backlogId: number) => void
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  })
  const config = statusConfig[status]

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[280px] max-w-[350px] ${isOver ? 'ring-2 ring-blue-500 rounded-lg' : ''}`}
    >
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-xs ${config.color}`}>
              {config.label}
            </span>
            <span className="text-gray-500 text-xs">({backlogs.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-3 pt-0 overflow-hidden">
          <ScrollArea className="h-full">
            <SortableContext
              items={backlogs.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              {backlogs.map((backlog) => (
                <SortableKanbanItem
                  key={backlog.id}
                  backlog={backlog}
                  isSelected={selectedBacklogId === backlog.id}
                  onClick={() => onItemClick?.(backlog.id)}
                />
              ))}
            </SortableContext>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

export const BacklogKanbanView = ({
  backlogs,
  onStatusChange,
  onItemClick,
  selectedBacklogId,
}: BacklogKanbanViewProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  )

  // const [activeId, setActiveId] = useState<number | null>(null)

  const handleDragStart = () => {
    // setActiveId(event.active.id as number) // 필요한 경우 사용
  }

  const handleDragOver = () => {
    // 드래그 오버 시 시각적 피드백만 제공
    // 실제 상태 변경은 handleDragEnd에서 처리
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    // setActiveId(null)

    if (!over) return

    const activeId = active.id as number
    const overId = over.id as string | number

    // 같은 백로그 아이템 위에 드롭한 경우 (같은 컬럼 내 순서 변경)
    if (typeof overId === 'number') {
      // 같은 컬럼 내에서 순서만 변경되므로 상태 변경 없음
      return
    }

    // 컬럼으로 드롭한 경우 (상태 변경)
    if (statusOrder.includes(overId as BacklogStatus)) {
      const backlog = backlogs.find((b) => b.id === activeId)
      if (backlog && backlog.status !== overId) {
        onStatusChange(activeId, overId as BacklogStatus)
      }
    }
  }

  const backlogsByStatus = statusOrder.reduce((acc, status) => {
    acc[status] = backlogs.filter((b) => b.status === status)
    return acc
  }, {} as Record<BacklogStatus, BacklogSummary[]>)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full w-full px-6 py-6 overflow-x-auto overflow-y-hidden">
        <div className="flex gap-4 h-full pb-4" style={{ minWidth: 'max-content' }}>
          {statusOrder.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              backlogs={backlogsByStatus[status]}
              selectedBacklogId={selectedBacklogId}
              onItemClick={onItemClick}
            />
          ))}
        </div>
      </div>
    </DndContext>
  )
}

