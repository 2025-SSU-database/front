import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Backlog, BacklogPayload } from "@/types/backlog"

const createBacklog = async (payload: BacklogPayload): Promise<Backlog> => {
  // TODO: API 호출로 교체
  // const response = await fetch('/api/backlogs', { method: 'POST', body: JSON.stringify(payload) })
  // return response.json()
  
  // 임시 더미 데이터 반환
  return {
    id: Date.now(), // 임시 ID
    ...payload,
    createUserId: 1, // 현재 사용자 ID로 교체 필요
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useCreateBacklog = (projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Backlog, Error, BacklogPayload>({
    mutationFn: createBacklog,
    onSuccess: () => {
      // 백로그 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['backlogs', projectId] })
    },
    onError: (error) => {
      console.error('Failed to create backlog:', error)
    },
  })
}

