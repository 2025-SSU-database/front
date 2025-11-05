import { useMutation, useQueryClient } from "@tanstack/react-query"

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
    },
    onError: (error) => {
      console.error('Failed to delete project:', error)
    },
  })
}

