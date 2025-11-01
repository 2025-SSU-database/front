import { useMutation, useQueryClient } from "@tanstack/react-query"

const deleteBacklog = async (backlogId: number): Promise<void> => {
  // TODO: API 호출로 교체
  // await fetch(`/api/backlogs/${backlogId}`, { method: 'DELETE' })
  
  // 임시 더미 구현 (실제로는 아무것도 안 함)
  console.log('Delete backlog:', backlogId)
}

export const useDeleteBacklog = (projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, number>({
    mutationFn: deleteBacklog,
    onSuccess: (_, deletedBacklogId) => {
      // 삭제된 백로그 캐시 제거
      queryClient.removeQueries({ queryKey: ['backlog', deletedBacklogId] })
      // 백로그 리스트 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['backlogs', projectId] })
    },
    onError: (error) => {
      console.error('Failed to delete backlog:', error)
    },
  })
}

