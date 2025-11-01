import { Task } from "./task"

export interface RoadMap {
  id: UUID
  projectID: UUID
  
  name: string
  tasks: Task[]
}