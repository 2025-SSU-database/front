'use client'

import React, { createContext, useContext, useMemo, ReactNode, FC } from 'react'
import { cn } from '@/lib/utils'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import { useSortable, SortableContext } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Types
export interface GanttFeature {
  id: number
  title: string
  startAt: Date
  endAt: Date
  status?: string
  priority?: number
  sprintId?: number
}

export type GanttRange = 'daily' | 'weekly' | 'monthly'

interface GanttContextValue {
  zoom: number
  range: GanttRange
  columnWidth: number
  sidebarWidth: number
  rowHeight: number
  features: GanttFeature[]
  onMoveFeature?: (id: number, startAt: Date, endAt: Date) => void
}

const GanttContext = createContext<GanttContextValue | null>(null)

const useGantt = () => {
  const context = useContext(GanttContext)
  if (!context) {
    throw new Error('useGantt must be used within GanttProvider')
  }
  return context
}

// Hook to get date range
export const useGanttDateRange = () => {
  const gantt = useGantt()
  return calculateDateRange(gantt.features, gantt.range)
}

// Date utilities
const getDaysInMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

const formatDate = (date: Date, format: 'short' | 'long' = 'short') => {
  if (format === 'short') {
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
  }
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

const getDaysBetween = (start: Date, end: Date) => {
  const diffTime = Math.abs(end.getTime() - start.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

const addDays = (date: Date, days: number) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

const getStartOfWeek = (date: Date) => {
  const result = new Date(date)
  const day = result.getDay()
  const diff = result.getDate() - day + (day === 0 ? -6 : 1) // Monday
  result.setDate(diff)
  return result
}

const getStartOfMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

// Calculate date range for timeline
const calculateDateRange = (features: GanttFeature[], range: GanttRange, currentDate?: Date) => {
  const baseDate = currentDate || new Date()

  if (features.length === 0) {
    if (range === 'daily') {
      return {
        start: addDays(baseDate, -14),
        end: addDays(baseDate, 14),
      }
    } else if (range === 'weekly') {
      return {
        start: addDays(baseDate, -28),
        end: addDays(baseDate, 28),
      }
    } else {
      return {
        start: addDays(baseDate, -90),
        end: addDays(baseDate, 90),
      }
    }
  }

  const dates = features.flatMap(f => [f.startAt, f.endAt])
  const minDate = new Date(Math.min(...dates.map(d => d.getTime())))
  const maxDate = new Date(Math.max(...dates.map(d => d.getTime())))

  // Add padding
  const padding = range === 'daily' ? 7 : range === 'weekly' ? 2 : 1
  const start = addDays(minDate, -padding * (range === 'daily' ? 1 : range === 'weekly' ? 7 : 30))
  const end = addDays(maxDate, padding * (range === 'daily' ? 1 : range === 'weekly' ? 7 : 30))

  return { start, end }
}

// Generate timeline columns
const generateTimelineColumns = (start: Date, end: Date, range: GanttRange) => {
  const columns: { date: Date; label: string; dayLabel?: string }[] = []
  let current = new Date(start)

  if (range === 'daily') {
    while (current <= end) {
      const dayName = current.toLocaleDateString('ko-KR', { weekday: 'short' })
      const dayNumber = current.getDate()
      columns.push({
        date: new Date(current),
        label: `${dayNumber}일`,
        dayLabel: dayName,
      })
      current = addDays(current, 1)
    }
  } else if (range === 'weekly') {
    current = getStartOfWeek(current)
    while (current <= end) {
      const weekEnd = addDays(current, 6)
      columns.push({
        date: new Date(current),
        label: `${formatDate(current, 'short')} - ${formatDate(weekEnd, 'short')}`,
      })
      current = addDays(current, 7)
    }
  } else {
    // monthly
    current = getStartOfMonth(current)
    while (current <= end) {
      columns.push({
        date: new Date(current),
        label: formatDate(current, 'short'),
      })
      current = new Date(current.getFullYear(), current.getMonth() + 1, 1)
    }
  }

  return columns
}

// Calculate feature position
const calculateFeaturePosition = (
  feature: GanttFeature,
  timelineStart: Date,
  range: GanttRange,
  columnWidth: number
) => {
  const daysFromStart = getDaysBetween(timelineStart, feature.startAt)
  const duration = getDaysBetween(feature.startAt, feature.endAt)

  let left = 0
  let width = 0

  if (range === 'daily') {
    left = daysFromStart * columnWidth
    width = (duration + 1) * columnWidth
  } else if (range === 'weekly') {
    const weeksFromStart = Math.floor(daysFromStart / 7)
    const weeksDuration = Math.ceil((duration + 1) / 7)
    left = weeksFromStart * columnWidth
    width = weeksDuration * columnWidth
  } else {
    // monthly
    const monthsFromStart =
      (feature.startAt.getFullYear() - timelineStart.getFullYear()) * 12 +
      (feature.startAt.getMonth() - timelineStart.getMonth())
    const monthsDuration =
      (feature.endAt.getFullYear() - feature.startAt.getFullYear()) * 12 +
      (feature.endAt.getMonth() - feature.startAt.getMonth()) +
      1
    left = monthsFromStart * columnWidth
    width = monthsDuration * columnWidth
  }

  return { left, width }
}

// Provider
interface GanttProviderProps {
  children: ReactNode
  features: GanttFeature[]
  range?: GanttRange
  zoom?: number
  columnWidth?: number
  sidebarWidth?: number
  rowHeight?: number
  onMoveFeature?: (id: number, startAt: Date, endAt: Date) => void
  className?: string
}

export const GanttProvider: FC<GanttProviderProps> = ({
  children,
  features,
  range = 'monthly',
  zoom = 100,
  columnWidth = 120,
  sidebarWidth = 250,
  rowHeight = 40,
  onMoveFeature,
  className,
}) => {
  const value: GanttContextValue = {
    zoom,
    range,
    columnWidth,
    sidebarWidth,
    rowHeight,
    features,
    onMoveFeature,
  }

  return (
    <GanttContext.Provider value={value}>
      <div className={cn('flex h-full w-full', className)}>{children}</div>
    </GanttContext.Provider>
  )
}

// Sidebar
interface GanttSidebarProps {
  children: ReactNode
  className?: string
}

export const GanttSidebar: FC<GanttSidebarProps> = ({ children, className }) => {
  const gantt = useGantt()
  return (
    <div
      className={cn('flex-shrink-0 border-r bg-muted/30', className)}
      style={{ width: gantt.sidebarWidth }}
    >
      {children}
    </div>
  )
}

interface GanttSidebarGroupProps {
  name: string
  children: ReactNode
  className?: string
}

export const GanttSidebarGroup: FC<GanttSidebarGroupProps> = ({ name, children, className }) => {
  return (
    <div className={cn('border-b', className)}>
      <div className="px-4 py-2 font-semibold text-sm bg-muted/50">{name}</div>
      <div>{children}</div>
    </div>
  )
}

interface GanttSidebarItemProps {
  feature: GanttFeature
  onSelectItem?: (id: number) => void
  className?: string
}

export const GanttSidebarItem: FC<GanttSidebarItemProps> = ({
  feature,
  onSelectItem,
  className,
}) => {
  const gantt = useGantt()
  return (
    <div
      className={cn(
        'px-4 py-2 text-sm cursor-pointer hover:bg-muted/50 border-b',
        className
      )}
      style={{ height: gantt.rowHeight }}
      onClick={() => onSelectItem?.(feature.id)}
    >
      <div className="truncate">{feature.title}</div>
    </div>
  )
}

// Timeline
interface GanttTimelineProps {
  children: ReactNode
  className?: string
}

export const GanttTimeline: FC<GanttTimelineProps> = ({ children, className }) => {
  return <div className={cn('flex-1 overflow-x-auto overflow-y-hidden', className)}>{children}</div>
}

interface GanttHeaderProps {
  className?: string
  onColumnHover?: (columnIndex: number | null, date: Date | null) => void
}

export const GanttHeader: FC<GanttHeaderProps> = ({ className, onColumnHover }) => {
  const gantt = useGantt()
  const { start, end } = calculateDateRange(gantt.features, gantt.range)
  const columns = generateTimelineColumns(start, end, gantt.range)
  const totalWidth = columns.length * gantt.columnWidth

  // Calculate position for a date
  const getDatePosition = (date: Date): number => {
    const daysDiff = (date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)
    return daysDiff * gantt.columnWidth
  }

  return (
    <div
      className={cn('sticky top-0 z-10 bg-background border-b', className)}
      style={{ height: gantt.rowHeight, width: `${totalWidth}px`, minWidth: '100%' }}
    >
      <div className="flex">
        {columns.map((col, index) => {
          const isToday = col.date.toDateString() === new Date().toDateString()
          return (
            <div
              key={index}
              className={cn(
                "border-r px-2 py-1 text-xs font-medium flex flex-col items-center justify-center relative",
                isToday && "bg-blue-50 border-blue-200",
                className
              )}
              style={{ width: gantt.columnWidth, minWidth: gantt.columnWidth }}
              onMouseEnter={() => onColumnHover?.(index, col.date)}
              onMouseLeave={() => onColumnHover?.(null, null)}
              data-date-position={getDatePosition(col.date)}
            >
              {gantt.range === 'daily' && col.dayLabel && (
                <div className="text-[10px] text-muted-foreground mb-0.5">{col.dayLabel}</div>
              )}
              <div className={cn(isToday && "text-blue-600 font-semibold")}>{col.label}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface GanttFeatureListProps {
  children: ReactNode
  className?: string
}

export const GanttFeatureList: FC<GanttFeatureListProps> = ({ children, className }) => {
  const gantt = useGantt()
  const { start, end } = calculateDateRange(gantt.features, gantt.range)
  const columns = generateTimelineColumns(start, end, gantt.range)
  const totalWidth = columns.length * gantt.columnWidth

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  )

  const handleDragEnd = (event: DragEndEvent) => {
    if (!gantt.onMoveFeature) return

    const { active, delta } = event
    if (!delta) return

    const feature = gantt.features.find((f) => f.id === active.id)
    if (!feature) return

    const daysDelta = Math.round(delta.x / gantt.columnWidth)
    const newStartAt = addDays(feature.startAt, daysDelta)
    const newEndAt = addDays(feature.endAt, daysDelta)

    gantt.onMoveFeature(feature.id, newStartAt, newEndAt)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={gantt.features.map((f) => f.id)}>
        <div className={cn('relative', className)} style={{ width: `${totalWidth}px`, minWidth: '100%' }}>
          {children}
        </div>
      </SortableContext>
    </DndContext>
  )
}

interface GanttFeatureListGroupProps {
  children: ReactNode
  className?: string
  sprintId?: number
  onRowHover?: (sprintId: number | null) => void
  hoveredDate?: Date | null
  showAddButton?: boolean
  onAddClick?: () => void
  addButtonContent?: ReactNode
  offsetHeight?: number
  onRowClick?: (date: Date) => void
}

export const GanttFeatureListGroup: FC<GanttFeatureListGroupProps> = ({
  children,
  className,
  sprintId,
  onRowHover,
  hoveredDate,
  showAddButton,
  onAddClick,
  addButtonContent,
  offsetHeight = 0,
  onRowClick,
}) => {
  const gantt = useGantt()
  const { start } = calculateDateRange(gantt.features, gantt.range)

  // Calculate position for a date
  const getDatePosition = (date: Date): number => {
    const daysDiff = (date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)
    return daysDiff * gantt.columnWidth
  }

  const handleRowClick = (e: React.MouseEvent) => {
    if (!onRowClick) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const days = Math.floor(x / gantt.columnWidth)
    const date = addDays(start, days)
    onRowClick(date)
  }

  return (
    <div
      className={cn('relative border-b border-gray-200', className)}
      style={{
        minHeight: gantt.rowHeight,
        paddingTop: offsetHeight > 0 ? `${offsetHeight}px` : undefined
      }}
      onMouseEnter={() => sprintId && onRowHover?.(sprintId)}
      onMouseLeave={() => onRowHover?.(null)}
      onClick={handleRowClick}
    >
      {children}
      {showAddButton && hoveredDate && (
        <div
          className="absolute top-1/2 -translate-y-1/2 z-30 pointer-events-auto"
          style={{
            left: `${getDatePosition(hoveredDate)}px`,
            transform: 'translateX(-50%)'
          }}
          onMouseEnter={() => sprintId && onRowHover?.(sprintId)}
          onClick={(e) => {
            e.stopPropagation()
            onAddClick?.()
          }}
        >
          {addButtonContent}
        </div>
      )}
    </div>
  )
}

interface GanttFeatureItemProps {
  feature: GanttFeature
  onMove?: (id: number, startAt: Date, endAt: Date) => void
  children?: ReactNode
  className?: string
  onClick?: (e: React.MouseEvent) => void
}

export const GanttFeatureItem: FC<GanttFeatureItemProps> = ({
  feature,
  onMove,
  children,
  className,
  onClick,
}) => {
  const gantt = useGantt()
  const { start } = calculateDateRange(gantt.features, gantt.range)
  const { left, width } = calculateFeaturePosition(feature, start, gantt.range, gantt.columnWidth)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: feature.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    left: `${left}px`,
    width: `${width}px`,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'absolute top-0 h-8 rounded-md px-2 flex items-center gap-2 bg-white border shadow-sm cursor-move hover:shadow-md transition-shadow',
        isDragging && 'shadow-lg z-50 opacity-80',
        className
      )}
      {...attributes}
      {...listeners}

      onClick={(e) => {
        e.stopPropagation()
        onClick?.(e)
      }}
    >
      {children || <span className="text-xs truncate">{feature.title}</span>}
    </div>
  )
}

// Today marker
interface GanttTodayProps {
  className?: string
}

export const GanttToday: FC<GanttTodayProps> = ({ className }) => {
  const gantt = useGantt()
  const { start } = calculateDateRange(gantt.features, gantt.range)
  const today = new Date()
  const daysFromStart = getDaysBetween(start, today)

  let left = 0
  if (gantt.range === 'daily') {
    left = daysFromStart * gantt.columnWidth
  } else if (gantt.range === 'weekly') {
    left = Math.floor(daysFromStart / 7) * gantt.columnWidth
  } else {
    const monthsFromStart =
      (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth())
    left = monthsFromStart * gantt.columnWidth
  }

  return (
    <div
      className={cn('absolute top-0 bottom-0 w-0.5 bg-red-500 z-20', className)}
      style={{ left: `${left}px` }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs px-2 py-1 rounded-b whitespace-nowrap">
        Today
      </div>
    </div>
  )
}

