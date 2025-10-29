export const BacklogStatusType = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  IN_REVIEW: "IN_REVIEW",
  DONE: "DONE",
  ARCHIVED: "ARCHIVED"
} as const

export type BacklogStatus = (typeof BacklogStatusType)[keyof typeof BacklogStatusType]

export interface BacklogSummary {
  id: number
  title: string
  status: BacklogStatus
  priority: number
  assignedUserId: number
  assignedSprintId: number
  updatedAt: ISODateString  // 리스트에서도 "1시간 전" 같은 표시용
}
export interface Backlog extends BacklogSummary {
  description: string
  createdAt: ISODateString
  createUserId: number
} 

export interface BacklogPayload {
  title: string
  priority: number
  status: BacklogStatus
  description: string
  assignedSprintId: number
  assignedUserId: number
}

export interface BacklogUpdatePayload {
  id: number
  title?: string
  priority?: number
  status?: BacklogStatus
  description?: string
  assignedSprintId?: number
  assignedUserId?: number
}