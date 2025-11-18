import { Team } from "./team"

export interface Project {
  id: number
  name: string;
  description?: string;
  poId: string;
  startDate: ISODateString;
  endDate: ISODateString;
  projectDocumentId: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ProjectDocument {
  id: string
  name: string
  description?: string
  authorId: string
  content: string
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ProjectSummary {
  id: number
  name: string;
  updatedAt: ISODateString;
}

export interface ProjectCreatePayload {
  name: string;
  description?: string;
  startDate: ISODateString;
  endDate: ISODateString;
}

export interface ProjectUpdatePayload {
  id: number
  name?: string;
  description?: string;
  projectDocumentId?: string;
  poId?: string;
  startDate?: ISODateString;
  endDate?: ISODateString;
}

