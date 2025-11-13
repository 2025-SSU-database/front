import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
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
      toast.success("백로그가 수정되었습니다")
    },
    onError: (error) => {
      console.error('Failed to update backlog:', error)
      toast.error("백로그 수정에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

