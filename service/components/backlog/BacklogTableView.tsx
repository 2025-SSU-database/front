'use client'

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  sortableKeyboardCoordinates,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BacklogSummary, BacklogStatus, BacklogStatusType } from '@/types/backlog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { GripVertical } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface BacklogTableViewProps {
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

const SortableTableRow = ({
  backlog,
  isSelected,
  onStatusChange,
  onClick,
}: {
  backlog: BacklogSummary
  isSelected: boolean
  onStatusChange: (backlogId: number, newStatus: BacklogStatus) => void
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
    <TableRow
      ref={setNodeRef}
      style={style}
      className={`cursor-pointer ${isSelected ? 'bg-blue-50' : ''} ${isDragging ? 'shadow-lg' : ''}`}
      onClick={onClick}
    >
      <TableCell className="w-10">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded inline-block"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4 text-gray-400" />
        </div>
      </TableCell>
      <TableCell className="font-medium">{backlog.title}</TableCell>
      <TableCell>
        <Select
          value={backlog.status}
          onValueChange={(value) => onStatusChange(backlog.id, value as BacklogStatus)}
          onClick={(e) => e.stopPropagation()}
        >
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(BacklogStatusType).map(([key, value]) => (
              <SelectItem key={value} value={value}>
                {statusConfig[value].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell>{backlog.priority}</TableCell>
      <TableCell>{backlog.createdBy.name || 'Empty'}</TableCell>
      <TableCell className="text-muted-foreground text-sm">
        {new Date(backlog.updatedAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </TableCell>
    </TableRow>
  )
}

export const BacklogTableView = ({
  backlogs,
  onStatusChange,
  onItemClick,
  selectedBacklogId,
}: BacklogTableViewProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    // 테이블 뷰에서는 순서 변경만 지원
    // 상태 변경은 Select 드롭다운으로 처리
    const { active, over } = event

    if (over && active.id !== over.id) {
      // 순서 변경은 UI에서만 반영 (서버 동기화는 선택사항)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>제목</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>우선순위</TableHead>
              <TableHead>생성자</TableHead>
              <TableHead>업데이트</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <SortableContext
              items={backlogs.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              {backlogs.map((backlog) => (
                <SortableTableRow
                  key={backlog.id}
                  backlog={backlog}
                  isSelected={selectedBacklogId === backlog.id}
                  onStatusChange={onStatusChange}
                  onClick={() => onItemClick?.(backlog.id)}
                />
              ))}
            </SortableContext>
          </TableBody>
        </Table>
      </div>
    </DndContext>
  )
}

