import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { WorkspaceProfile } from '@/types/workspace'
import { UpdateWorkspaceProfilePayload } from '@/types/workspace'
import { updateWorkspaceProfile } from '@/lib/api/workspace/client'

export const useUpdateWorkspaceProfile = (workspaceId: string) => {
  const queryClient = useQueryClient()

  return useMutation<WorkspaceProfile, Error, UpdateWorkspaceProfilePayload>({
    mutationFn: (payload) => updateWorkspaceProfile(workspaceId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['workspaceProfile', workspaceId], data)
      toast.success("워크스페이스가 수정되었습니다")
    },
    onError: (error) => {
      toast.error("워크스페이스 수정에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

