import { Team } from "./team"

export interface Project {
  id: string
  name: string;
  description?: string;
  teams: Team[];
  PRD_ID: string

  createdAt: ISODateString;
}

export interface ProjectPayload {
  id: string
  name: string;
  description?: string;
  teams: Team[];
  PRD_ID: string
}

