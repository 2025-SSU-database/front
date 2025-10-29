import { BaseTime } from "./baseTime"

// 일반 회의록, 데일리 스탠드업 
export const DocType = {
  STANDUP: "STANDUP",
  MEETING_NOTE: "MEETING_NOTE",
} as const

export type DocType = (typeof DocType)[keyof typeof DocType]

export interface Doc extends BaseTime {
  id: number
  title: string
  status: number
  url: string
  type: DocType
  participants: number[]
}

export interface DocPayload {
  title: string
  status: number
  url: string
  type: DocType
  participants: number[]
}

export interface DocUpdatePayload {
  id: number
  title?: string
  status?: number
  url?: string
  type?: DocType
  participants?: number[]
}