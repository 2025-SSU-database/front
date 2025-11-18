import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Project, ProjectUpdatePayload } from "@/types/project"
import { updateProject } from "@/lib/api/project/client"

export const useUpdateProject = (workspaceId: string, projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Project, Error, ProjectUpdatePayload>({
    mutationFn: (payload) => updateProject(workspaceId, projectId, payload),
    onSuccess: (data) => {
      // 특정 프로젝트 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['project', data.id] })
      // 프로젝트 리스트도 무효화하여 리스트 업데이트
      queryClient.invalidateQueries({ queryKey: ['projects', workspaceId] })
      toast.success("프로젝트가 수정되었습니다")
    },
    onError: (error) => {
      console.error('Failed to update project:', error)
      toast.error("프로젝트 수정에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

