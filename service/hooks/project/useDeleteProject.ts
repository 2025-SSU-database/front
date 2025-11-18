import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

const deleteProject = async (projectId: string): Promise<void> => {
  // TODO: API 호출로 교체
  // await fetch(`/api/projects/${projectId}`, { 
  //   method: 'DELETE' 
  // })
  
  // 임시 더미 구현 (실제로는 아무것도 안 함)
  console.log('Delete project:', projectId)
}

export const useDeleteProject = (orgID: string) => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: deleteProject,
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

