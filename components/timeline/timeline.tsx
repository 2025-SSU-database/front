'use client'

import { Project } from "@/types/project"
import { Task } from "@/types/task"
import { useTask } from "@/hooks/useTask"
import { useEffect, useState } from "react"
import { DndContext, DragEndEvent, DragOverlay, useDraggable, useDroppable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"

interface TimelineProps {
  selectedProject: Project
}

interface TaskBarProps {
  task: Task
  timelineStartDate: Date
}

const TaskBar = ({ task, timelineStartDate }: TaskBarProps) => {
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

const TimelineGrid = ({ weeks }: { weeks: { label: string, days: number }[] }) => {
  return (
    <div className="flex border-b">
      {weeks.map((week, idx) => (
        <div
          key={idx}
          className="border-r px-2 py-1 text-center text-sm font-medium"
          style={{ width: `${week.days * 80}px` }}
        >
          {week.label}
        </div>
      ))}
    </div>
  )
}

const TimelineDays = ({ days }: { days: { date: Date, dayName: string, dayNumber: number }[] }) => {
  return (
    <div className="flex border-b">
      {days.map((day, idx) => (
        <div key={idx} className="w-20 border-r px-1 py-2 text-center text-xs text-gray-600">
          <div>{day.dayName}</div>
          <div className="font-medium">{day.dayNumber}</div>
        </div>
      ))}
    </div>
  )
}

const TeamRow = ({ teamName, tasks, timelineStartDate }: { teamName: string, tasks: Task[], timelineStartDate: Date }) => {
  const { setNodeRef } = useDroppable({
    id: `team-${teamName}`
  })

  return (
    <div className="flex border-b">
      <div className="w-40 px-4 py-3 border-r font-medium text-sm bg-white sticky left-0 z-10">
        {teamName}
      </div>
      <div ref={setNodeRef} className="flex-1 relative py-2" style={{ minHeight: `${Math.max(tasks.length * 40, 80)}px` }}>
        {tasks.map((task, idx) => (
          <div key={task.id} style={{ position: 'absolute', top: `${idx * 40}px`, left: 0, right: 0 }}>
            <TaskBar task={task} timelineStartDate={timelineStartDate} />
          </div>
        ))}
      </div>
    </div>
  )
}

export const Timeline = ({ selectedProject }: TimelineProps) => {
  const { getTeamTasksMutation } = useTask()
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    const teamIDs = selectedProject.teams.map(team => team.id)
    getTeamTasksMutation.mutate(teamIDs, {
      onSuccess: (data) => {
        setTasks(data)
      }
    })
  }, [selectedProject])

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      // Handle task reordering or moving between teams
      console.log('Moved task:', active.id, 'to:', over.id)
      // Implement your task update logic here
    }
  }

  // Generate continuous date range from all tasks
  const generateDateRange = () => {
    if (tasks.length === 0) {
      // Default to current month if no tasks
      const today = new Date()
      const start = new Date(today.getFullYear(), today.getMonth(), 1)
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      return { start, end }
    }

    const allDates = tasks.flatMap(task => [
      new Date(task.stardDate),
      new Date(task.endDate)
    ])

    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())))
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())))

    // Add some padding
    minDate.setDate(minDate.getDate() - 3)
    maxDate.setDate(maxDate.getDate() + 3)

    return { start: minDate, end: maxDate }
  }

  const { start: startDate, end: endDate } = generateDateRange()

  // Generate all days between start and end
  const generateDays = () => {
    const days = []
    const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
    const current = new Date(startDate)

    while (current <= endDate) {
      days.push({
        date: new Date(current),
        dayName: dayNames[current.getDay()],
        dayNumber: current.getDate()
      })
      current.setDate(current.getDate() + 1)
    }

    return days
  }

  // Generate week headers
  const generateWeeks = (days: ReturnType<typeof generateDays>) => {
    const weeks = []
    const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

    for (let i = 0; i < days.length; i += 7) {
      const weekStart = days[i].date
      const weekEnd = days[Math.min(i + 6, days.length - 1)].date

      const startMonth = monthNames[weekStart.getMonth()]
      const endMonth = monthNames[weekEnd.getMonth()]
      const startDay = String(weekStart.getDate()).padStart(2, '0')
      const endDay = String(weekEnd.getDate()).padStart(2, '0')

      weeks.push({
        label: `${startMonth} ${startDay} - ${endMonth} ${endDay}`,
        days: Math.min(7, days.length - i)
      })
    }

    return weeks
  }

  const days = generateDays()
  const weeks = generateWeeks(days)

  // Group tasks by team
  const tasksByTeam = selectedProject.teams.map(team => ({
    team,
    tasks: tasks.filter(task => task.teamID === team.id)
  }))

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="border rounded-lg overflow-auto">
        <div className="flex">
          <div className="w-40 border-r bg-white sticky left-0 z-10">
            <div className="px-4 py-3 border-b font-semibold text-sm">Team</div>
            <div className="px-4 py-2 border-b text-xs text-gray-500">Timeline</div>
          </div>
          <div className="flex-1 overflow-x-auto">
            <TimelineGrid weeks={weeks} />
            <TimelineDays days={days} />
          </div>
        </div>

        <div>
          {tasksByTeam.map(({ team, tasks }) => (
            <TeamRow key={team.id} teamName={team.name} tasks={tasks} timelineStartDate={startDate} />
          ))}
        </div>
      </div>
    </DndContext>
  )
}