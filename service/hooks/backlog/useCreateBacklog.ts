import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Backlog, BacklogPayload } from "@/types/backlog"
import { createBacklog as createBacklogApi } from "@/lib/api/backlog/client"

export const useCreateBacklog = (workspaceId: string, projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Backlog, Error, BacklogPayload>({
    mutationFn: (payload) => createBacklogApi(workspaceId, projectId, payload),
    onSuccess: () => {
      // 백로그 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['backlogs', projectId] })
      toast.success("백로그가 생성되었습니다")
    },
    onError: (error) => {
      console.error('Failed to create backlog:', error)
      toast.error("백로그 생성에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

