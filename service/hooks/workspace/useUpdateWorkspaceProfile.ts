import { useMutation, useQueryClient } from '@tanstack/react-query'
import { WorkspaceProfile } from '@/types/workspace'
import { getMockWorkspaceProfile, setMockWorkspaceProfile } from './useWorkspaceProfile'

type WorkspaceRole = WorkspaceProfile['role']
type AllowedRole = Extract<WorkspaceRole, 'OWNER' | 'ADMIN'>

const isAllowedRole = (role: WorkspaceRole): role is AllowedRole => {
  return role === 'OWNER' || role === 'ADMIN'
}

export interface UpdateWorkspaceProfilePayload {
  id: string
  name: string
}

const mutateWorkspaceProfile = async (payload: UpdateWorkspaceProfilePayload): Promise<WorkspaceProfile> => {
  const current = getMockWorkspaceProfile(payload.id)

  if (!isAllowedRole(current.role)) {
    throw new Error('워크스페이스 접근 권한이 없습니다.')
  }

  const trimmedName = payload.name.trim()
  if (trimmedName.length < 2 || trimmedName.length >= 100) {
    throw new Error('워크스페이스 이름은 2자 이상 100자 미만이어야 합니다.')
  }

  await new Promise((resolve) => setTimeout(resolve, 200))

  const updatedWorkspace: WorkspaceProfile = {
    ...current,
    name: trimmedName,
    updatedAt: new Date().toISOString(),
  }

  setMockWorkspaceProfile(updatedWorkspace)

  return { ...updatedWorkspace }
}

export const useUpdateWorkspaceProfile = (workspaceId: string) => {
  const queryClient = useQueryClient()

  return useMutation<WorkspaceProfile, Error, Omit<UpdateWorkspaceProfilePayload, 'id'>>({
    mutationFn: (payload) => mutateWorkspaceProfile({ id: workspaceId, name: payload.name }),
    onSuccess: (data) => {
      queryClient.setQueryData(['workspaceProfile', workspaceId], data)
    },
  })
}

