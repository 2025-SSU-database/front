import { User } from "./user";

export const TaskStatusType = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  DONE: "DONE"
} as const
export type TaskStatus = (typeof TaskStatusType)[keyof typeof TaskStatusType];

export const PriorityType = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH"
} as const
export type Priority = (typeof PriorityType)[keyof typeof PriorityType];

export interface Task {
  id: UUID;
  teamID: UUID;
  title: string;
  status: TaskStatus
  priority: Priority
  description?: string;

  assignee?: User;

  /**
   * yyyy-mm-dd
   */
  stardDate: ISODateString;

  /**
   * yyyy-mm-dd
   */
  endDate: ISODateString;

  createdAt: ISODateString;
  updatedAt: ISODateString;
}

interface TaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  assignee?: UUID | null;
  startDate: ISODateString;
  endDate: ISODateString;
}