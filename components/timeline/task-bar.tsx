import { Task } from "@/types/task"
import { useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"

interface TaskBarProps {
  task: Task
  timelineStartDate: Date
}
export const TaskBar = ({ task, timelineStartDate }: TaskBarProps) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task }
  })

  const taskStartDate = new Date(task.stardDate)
  const taskEndDate = new Date(task.endDate)

  // Calculate position from timeline start (in days)
  const dayWidth = 80 // 80px per day (matches w-20 in TimelineDays)
  const startOffset = Math.floor((taskStartDate.getTime() - timelineStartDate.getTime()) / (1000 * 60 * 60 * 24))
  const duration = Math.ceil((taskEndDate.getTime() - taskStartDate.getTime()) / (1000 * 60 * 60 * 24)) + 1

  const style = {
    position: 'absolute' as const,
    left: `${startOffset * dayWidth}px`,
    width: `${duration * dayWidth - 4}px`, // -4px for padding
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'bg-blue-500'
      case 'MEDIUM': return 'bg-blue-400'
      case 'LOW': return 'bg-green-400'
      default: return 'bg-gray-400'
    }
  }

  const getStatusOpacity = (status: string) => {
    return status === 'DONE' ? 'opacity-70' : 'opacity-100'
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        ${getPriorityColor(task.priority)}
        ${getStatusOpacity(task.status)}
        h-8 rounded px-2 flex items-center text-white text-sm cursor-move
        hover:brightness-110 transition-all
      `}
    >
      <span className="truncate">{task.title}</span>
    </div>
  )
}