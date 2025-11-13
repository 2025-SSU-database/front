import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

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
      toast.success("백로그가 삭제되었습니다")
    },
    onError: (error) => {
      console.error('Failed to delete backlog:', error)
      toast.error("백로그 삭제에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

