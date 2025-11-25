import { User } from "next-auth"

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
  projectId: number
  sprintId: number
  title: string
  status: BacklogStatus
  priority: number
  updatedAt: ISODateString  // 리스트에서도 "1시간 전" 같은 표시용
  createdBy: User
  assignee?: User
}
export interface Backlog extends BacklogSummary {
  description: string
  createdAt: ISODateString
  createUserId: number

} 

export interface CreateBacklogPayload {
  workspaceId: number
  projectId: number
  payload: BacklogPayload
}

export interface BacklogPayload {
  title: string
  priority: number
  description: string
}

export interface BacklogUpdatePayload {
  id: number
  title?: string
  priority?: number
  status?: BacklogStatus
  description?: string
  sprintId?: number
  assignedUserId?: number
}