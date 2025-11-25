
export const WorkspaceType = {
  PERSONAL: "PERSONAL",
  TEAM: "TEAM",
} as const
export type WorkspaceType = (typeof WorkspaceType)[keyof typeof WorkspaceType]

export interface Workspace {
  id: string
  subdomain: string
  name: string
  type: WorkspaceType
}

export interface WorkspaceProfile {
  id: string
  name: string
  subdomain: string
  role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'GUEST'
  createdAt: string
  updatedAt: string
}

export interface CreateWorkspacePayload {
  name: string
}

export interface UpdateWorkspaceProfilePayload {
  name: string
}

export interface WorkspaceMember {
  memberId: number
  role: 'OWNER' | 'ADMIN' | 'MEMBER'
  joinedAt: string
  user: {
    id: number
    email: string
    name: string
    subdomain: string | null
    avatarUrl: string | null
    preferredLanguage: string | null
  }
}