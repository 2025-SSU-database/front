import { Workspace, WorkspaceType } from "@/types/workspace";

export const user_workspace: Workspace[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    subdomain: "acme",
    name: "ACME Workspace",
    type: WorkspaceType.PERSONAL,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    subdomain: "acme2",
    name: "ACME Workspace2",
    type: WorkspaceType.TEAM,
  }
]