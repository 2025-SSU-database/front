import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Backlog, BacklogUpdatePayload } from "@/types/backlog"

const updateBacklog = async (payload: BacklogUpdatePayload): Promise<Backlog> => {
  // TODO: API 호출로 교체
  // const response = await fetch(`/api/backlogs/${payload.id}`, { 
  //   method: 'PATCH', 
  //   body: JSON.stringify(payload) 
  // })
  // return response.json()
  
  // 임시 더미 데이터 반환
  return {
    id: payload.id,
    title: payload.title || 'Updated Title',
    priority: payload.priority || 1,
    status: payload.status || 'TODO',
    description: payload.description || 'Updated Description',
    assignedSprintId: payload.assignedSprintId || 0,
    assignedUserId: payload.assignedUserId || 0,
    createUserId: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useUpdateBacklog = (projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Backlog, Error, BacklogUpdatePayload>({
    mutationFn: updateBacklog,
    onSuccess: (data) => {
      // 특정 백로그 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['backlog', data.id] })
      // 백로그 리스트도 무효화하여 리스트 업데이트
      queryClient.invalidateQueries({ queryKey: ['backlogs', projectId] })
    },
    onError: (error) => {
      console.error('Failed to update backlog:', error)
    },
  })
}

