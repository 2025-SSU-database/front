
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