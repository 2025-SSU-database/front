import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Project, ProjectUpdatePayload } from "@/types/project"

const updateProject = async (payload: ProjectUpdatePayload): Promise<Project> => {
  // TODO: API 호출로 교체
  // const response = await fetch(`/api/projects/${payload.id}`, { 
  //   method: 'PATCH', 
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload) 
  // })
  // return response.json()
  
  // 임시 더미 데이터 반환
  return {
    id: payload.id,
    name: payload.name || 'Updated Project Name',
    description: payload.description || 'Updated Description',
    projectDocumentId: payload.projectDocumentId || 'prd_updated',
    poId: payload.poId || 'po_updated',
    startDate: payload.startDate || '2025-01-01',
    endDate: payload.endDate || '2025-01-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useUpdateProject = (orgID: string) => {
  const queryClient = useQueryClient()

  return useMutation<Project, Error, ProjectUpdatePayload>({
    mutationFn: updateProject,
    onSuccess: (data) => {
      // 특정 프로젝트 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['project', data.id] })
      // 프로젝트 리스트도 무효화하여 리스트 업데이트
      queryClient.invalidateQueries({ queryKey: ['projects', orgID] })
    },
    onError: (error) => {
      console.error('Failed to update project:', error)
    },
  })
}

