'use client'

import { Project } from "@/types/project"
import { Task } from "@/types/task"
import { useTask } from "@/hooks/useTask"
import { useEffect, useState } from "react"
import { Gantt, Task as GanttTask, ViewMode } from "gantt-task-react"
import "gantt-task-react/dist/index.css"

interface TimelineProps {
  selectedProject: Project
}

export const Timeline = ({ selectedProject }: TimelineProps) => {
  const { getTeamTasksMutation } = useTask()
  const [tasks, setTasks] = useState<Task[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Day)
  const [ganttTasks, setGanttTasks] = useState<GanttTask[]>([])

  useEffect(() => {
    const teamIDs = selectedProject.teams.map(team => team.id)
    getTeamTasksMutation.mutate(teamIDs, {
      onSuccess: (data) => {
        setTasks(data)
      }
    })
  }, [selectedProject])

  const handleExpanderClick = (task: GanttTask) => {
    setGanttTasks(prevTasks =>
      prevTasks.map(t =>
        t.id === task.id ? { ...t, hideChildren: !t.hideChildren } : t
      )
    )
  }

  // Build tasks grouped by team
  useEffect(() => {
    const allTasks: GanttTask[] = []

    selectedProject.teams.forEach(team => {
      const teamTasks = tasks.filter(t => t.teamID === team.id)

      // Add team as project
      if (teamTasks.length === 0) {
        allTasks.push({
          start: new Date(),
          end: new Date(Date.now() + 86400000), // +1 day
          name: team.name,
          id: team.id,
          type: 'project',
          progress: 0,
          isDisabled: true,
          hideChildren: false
        })
      } else {
        const startDates = teamTasks.map(t => new Date(t.stardDate).getTime())
        const endDates = teamTasks.map(t => new Date(t.endDate).getTime())
        const avgProgress = teamTasks.reduce((acc, t) =>
          acc + (t.status === 'DONE' ? 100 : t.status === 'IN_PROGRESS' ? 50 : 0), 0
        ) / teamTasks.length

        allTasks.push({
          start: new Date(Math.min(...startDates)),
          end: new Date(Math.max(...endDates)),
          name: team.name,
          id: team.id,
          type: 'project',
          progress: avgProgress,
          isDisabled: true,
          hideChildren: false
        })

        // Add team's tasks right after the team
        teamTasks.forEach(task => {
          const progress = task.status === 'DONE' ? 100 : task.status === 'IN_PROGRESS' ? 50 : 0

          allTasks.push({
            start: new Date(task.stardDate),
            end: new Date(task.endDate),
            name: task.title,
            id: task.id,
            type: 'task',
            progress: progress,
            isDisabled: false,
            styles: {
              progressColor: task.priority === 'HIGH' ? '#3b82f6' : task.priority === 'MEDIUM' ? '#60a5fa' : '#4ade80',
              progressSelectedColor: task.priority === 'HIGH' ? '#2563eb' : task.priority === 'MEDIUM' ? '#3b82f6' : '#22c55e',
            },
            project: team.id
          })
        })
      }
    })

    setGanttTasks(allTasks)
  }, [tasks, selectedProject])

  if (ganttTasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        No tasks available
      </div>
    )
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setViewMode(ViewMode.Day)}
          className={`px-4 py-2 rounded ${viewMode === ViewMode.Day ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Day
        </button>
        <button
          onClick={() => setViewMode(ViewMode.Week)}
          className={`px-4 py-2 rounded ${viewMode === ViewMode.Week ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Week
        </button>
        <button
          onClick={() => setViewMode(ViewMode.Month)}
          className={`px-4 py-2 rounded ${viewMode === ViewMode.Month ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Month
        </button>
      </div>
      <Gantt
          tasks={ganttTasks}
          viewMode={viewMode}
          locale="en"
          listCellWidth="200px"
          columnWidth={viewMode === ViewMode.Month ? 300 : viewMode === ViewMode.Week ? 250 : 65}
          onExpanderClick={handleExpanderClick}
        />
    </div>
  )
}