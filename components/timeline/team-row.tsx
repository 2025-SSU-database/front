import { useDroppable } from "@dnd-kit/core"
import { TaskBar } from "./task-bar"
import { Task } from "@/types/task"

export const TeamRow = ({ 
  teamName, 
  tasks, 
  timelineStartDate 
}: { 
  teamName: string, 
  tasks: Task[], 
  timelineStartDate: Date }) => {
  const { setNodeRef } = useDroppable({
    id: `team-${teamName}`
  })

  return (
    <div ref={setNodeRef} className="flex-1 relative py-2" style={{ minHeight: `${Math.max(tasks.length * 40, 80)}px` }}>
      {tasks.map((task, idx) => (
        <div key={task.id} style={{ position: 'absolute', top: `${idx * 40}px`, left: 0, right: 0 }}>
          <TaskBar task={task} timelineStartDate={timelineStartDate} />
        </div>
      ))}
    </div>
  )
}