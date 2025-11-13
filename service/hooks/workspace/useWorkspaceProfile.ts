import { useQuery } from '@tanstack/react-query'
import { WorkspaceProfile } from '@/types/workspace'
import { useAuth } from '@/hooks/auth/useAuth'
import { getUserWorkspaces } from '@/lib/api/workspace/client'

const createInitialWorkspaceProfile = (workspaceId: string): WorkspaceProfile => ({
  id: workspaceId,
  name: '워크스페이스 이름',
  subdomain: 'my-first-ws',
  role: 'OWNER',
  createdAt: '2025-11-04T05:52:17.575991',
  updatedAt: '2025-11-04T05:52:17.575991',
})

const mockWorkspaceProfiles = new Map<string, WorkspaceProfile>()

const getOrCreateWorkspaceProfile = (workspaceId: string) => {
  if (!mockWorkspaceProfiles.has(workspaceId)) {
    mockWorkspaceProfiles.set(workspaceId, createInitialWorkspaceProfile(workspaceId))
  }
  return mockWorkspaceProfiles.get(workspaceId)!
}

export const useWorkspaceProfile = () => {
  const { user } = useAuth()

  console.log(user?.id, user)
  return useQuery<WorkspaceProfile[]>({
    queryKey: ['workspaces', user?.id],
    queryFn: () => getUserWorkspaces(),
    enabled: !!user?.id && !!user,
  })
}

export const getMockWorkspaceProfile = getOrCreateWorkspaceProfile
export const setMockWorkspaceProfile = (workspace: WorkspaceProfile) => {
  mockWorkspaceProfiles.set(workspace.id, workspace)
}

