import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Sprint, CreateSprintPayload } from "@/types/sprint"
import { createSprint as createSprintApi } from "@/lib/api/sprint/client"

export const useCreateSprint = (workspaceId: string, projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Sprint, Error, CreateSprintPayload>({
    mutationFn: (payload) => createSprintApi(workspaceId, projectId, payload),
    onSuccess: () => {
      // 스프린트 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['sprints', workspaceId, projectId] })
      toast.success("스프린트가 생성되었습니다")
    },
    onError: (error) => {
      console.error('Failed to create sprint:', error)
      toast.error("스프린트 생성에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

