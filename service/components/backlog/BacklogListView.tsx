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

  return (
    <div ref={setNodeRef} style={style}>
      <Item
        asChild
        className={`cursor-pointer transition ${
          isSelected ? 'bg-blue-50 border-blue-300' : ''
        } ${isDragging ? 'shadow-lg' : ''}`}
      >
        <ItemContent onClick={onClick} className="flex items-center gap-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
          >
            <GripVertical className="w-4 h-4 text-gray-400" />
          </div>
          <div className="flex-1">
            <div className="font-medium">{backlog.title}</div>
            <div className="text-sm text-gray-500">
              Priority: {backlog.priority} • {backlog.status}
            </div>
          </div>
        </ItemContent>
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

