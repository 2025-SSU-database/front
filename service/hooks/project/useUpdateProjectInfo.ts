import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ProjectUpdatePayload } from "@/types/project"

const updateProjectInfo = async (project: ProjectUpdatePayload): Promise<string> => {
  // TODO: API 호출로 교체
  // const response = await fetch(`/api/projects/${project.id}/info`, { 
  //   method: 'PATCH', 
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(project) 
  // })
  // return response.json()
  
  // 임시 더미 구현
  console.log('Update project info:', project)
  return 'success'
}

export const useUpdateProjectInfo = (projectId: string, orgID: string) => {
  const queryClient = useQueryClient()

  return useMutation<string, Error, ProjectUpdatePayload>({
    mutationFn: updateProjectInfo,
    onSuccess: () => {
      // 특정 프로젝트 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
      // 프로젝트 리스트도 무효화
      queryClient.invalidateQueries({ queryKey: ['projects', orgID] })
    },
    onError: (error) => {
      console.error('Failed to update project info:', error)
    },
  })
}

