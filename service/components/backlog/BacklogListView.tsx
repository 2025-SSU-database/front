'use client'

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BacklogSummary, BacklogStatus } from '@/types/backlog'
import { Item, ItemContent } from '@/components/ui/item'
import { GripVertical } from 'lucide-react'
import { UserAvatar } from '@/components/ui/user-avatar'

interface BacklogListViewProps {
  backlogs: BacklogSummary[]
  onStatusChange: (backlogId: number, newStatus: BacklogStatus) => void
  onItemClick?: (backlogId: number) => void
  selectedBacklogId?: number | null
}

const SortableBacklogItem = ({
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = String(date.getFullYear()).slice(2)
    return `${day}.${month}.${year}`
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Item
        asChild
        className={`cursor-pointer transition ${
          isSelected ? 'bg-blue-50 border-blue-300' : ''
        } ${isDragging ? 'shadow-lg' : ''} p-0 gap-0`}
      >
        <div className="flex items-center w-full p-3 hover:bg-accent/50 rounded-md" onClick={onClick}>
          {/* Drag Handle */}
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-2 mr-2 hover:bg-gray-100 rounded shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="w-4 h-4 text-gray-400" />
          </div>

          {/* Priority */}
          <div className="w-24 shrink-0 flex justify-center mr-4">
            <div className="bg-[#f9f9f9] px-2 py-1 rounded text-sm font-medium text-black">
              Priority: {backlog.priority}
            </div>
          </div>

          {/* Status */}
          <div className="w-24 shrink-0 flex justify-center mr-4">
            <div className="bg-[#f9f9f9] px-2 py-1 rounded text-sm font-medium text-black truncate max-w-full text-center">
              {backlog.status}
            </div>
          </div>

          {/* Title */}
          <div className="flex-1 font-medium text-base truncate mr-4">
            {backlog.title}
          </div>

          {/* Date */}
          <div className="w-24 shrink-0 text-sm text-gray-500 text-right mr-4">
            {formatDate(backlog.updatedAt)}
          </div>

          {/* Assignee Avatar */}
          <div className="shrink-0">
             <UserAvatar user={backlog.assignee} className="h-8 w-8" showUnassigned />
          </div>
        </div>
      </Item>
    </div>
  )
}

export const BacklogListView = ({
  backlogs,
  onStatusChange,
  onItemClick,
  selectedBacklogId,
}: BacklogListViewProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    // 리스트뷰에서는 순서 변경만 지원
    // 상태 변경은 칸반뷰에서만 지원
    const { active, over } = event

    if (over && active.id !== over.id) {
      // 순서 변경은 UI에서만 반영 (서버 동기화는 선택사항)
      // 필요시 onReorder 콜백을 통해 처리 가능
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={backlogs.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {backlogs.map((backlog) => (
            <SortableBacklogItem
              key={backlog.id}
              backlog={backlog}
              isSelected={selectedBacklogId === backlog.id}
              onClick={() => onItemClick?.(backlog.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
