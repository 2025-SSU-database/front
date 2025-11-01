import { User } from "./user";

export interface Team {
  id: UUID
  name: string;
  description?: string;
  members: User[]
  color?: string
}