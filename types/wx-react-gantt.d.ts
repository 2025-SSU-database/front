declare module 'wx-react-gantt' {
  import { ReactElement } from 'react'

  export interface Task {
    id: string | number
    start: Date
    end: Date
    text: string
    progress?: number
    type?: 'task' | 'project' | 'milestone'
    parent?: string | number
    open?: boolean
  }

  export interface Scale {
    unit: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'
    step: number
    format: string
  }

  export interface GanttProps {
    tasks: Task[]
    zoom?: number
    scales?: Scale[]
    columns?: Array<{
      name: string
      label: string
      width?: number
    }>
    cellWidth?: number
    cellHeight?: number
    readonly?: boolean
    onTaskClick?: (id: string | number) => void
    onTaskDblClick?: (id: string | number) => void
    onTaskMove?: (id: string | number, start: Date, end: Date) => void
    onTaskProgress?: (id: string | number, progress: number) => void
  }

  export const Gantt: (props: GanttProps) => ReactElement
}
