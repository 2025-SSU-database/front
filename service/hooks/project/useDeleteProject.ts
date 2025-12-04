import { deleteProject } from "@/lib/api/project/client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export const useDeleteProject = (orgID: string, projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: () => deleteProject(orgID, projectId),
    onSuccess: (_, deletedProjectId) => {
      // 삭제된 프로젝트 캐시 제거
      queryClient.removeQueries({ queryKey: ['project', deletedProjectId] })
      // 프로젝트 리스트 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['projects', orgID] })
      toast.success("프로젝트가 삭제되었습니다")
    },
    onError: (error) => {
      console.error('Failed to delete project:', error)
      toast.error("프로젝트 삭제에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

