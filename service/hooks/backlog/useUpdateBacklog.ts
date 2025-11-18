import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Backlog, BacklogUpdatePayload } from "@/types/backlog"
import { updateBacklog as updateBacklogApi } from "@/lib/api/backlog/client"

export const useUpdateBacklog = (workspaceId: string, projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Backlog, Error, BacklogUpdatePayload>({
    mutationFn: async (payload: BacklogUpdatePayload) => {
      const { id, ...updatePayload } = payload
      return updateBacklogApi(workspaceId, projectId, id, updatePayload)
    },
    onSuccess: (data) => {
      // 특정 백로그 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['backlog', data.id] })
      // 백로그 리스트도 무효화하여 리스트 업데이트
      queryClient.invalidateQueries({ queryKey: ['backlogs', projectId] })
      toast.success("백로그가 수정되었습니다")
    },
    onError: (error) => {
      console.error('Failed to update backlog:', error)
      toast.error("백로그 수정에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

