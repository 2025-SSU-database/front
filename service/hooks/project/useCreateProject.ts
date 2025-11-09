import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Project, ProjectCreatePayload } from "@/types/project"

const createProject = async (payload: ProjectCreatePayload): Promise<Project> => {
  // TODO: API 호출로 교체
  // const response = await fetch('/api/projects', { 
  //   method: 'POST', 
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload) 
  // })
  // return response.json()
  
  // 임시 더미 데이터 반환
  const now = new Date().toISOString()
  return {
    id: `project_${Date.now()}`, // 임시 ID
    name: payload.name,
    description: payload.description,
    projectDocumentId: payload.projectDocumentId,
    poId: payload.poId,
    startDate: payload.startDate,
    endDate: payload.endDate,
    createdAt: now,
    updatedAt: now,
  }
}

export const useCreateProject = (orgID: string) => {
  const queryClient = useQueryClient()

  return useMutation<Project, Error, ProjectCreatePayload>({
    mutationFn: createProject,
    onSuccess: () => {
      // 프로젝트 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['projects', orgID] })
    },
    onError: (error) => {
      console.error('Failed to create project:', error)
    },
  })
}

