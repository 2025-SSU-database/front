export interface Sprint {
  id: number
  projectId: number
  name: string
  sprintNumber: number
  goal: string
  startDate: ISODateString
  endDate: ISODateString
  createdAt: ISODateString
  updatedAt: ISODateString
}