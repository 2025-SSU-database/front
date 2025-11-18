import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

const deleteDoc = async (docId: number): Promise<void> => {
  // TODO: API 호출로 교체
  // await fetch(`/api/docs/${docId}`, { method: 'DELETE' })
  
  // 임시 더미 구현 (실제로는 아무것도 안 함)
  console.log('Delete doc:', docId)
}

export const useDeleteDoc = (projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, number>({
    mutationFn: deleteDoc,
    onSuccess: (_, deletedDocId) => {
      // 삭제된 문서 캐시 제거
      queryClient.removeQueries({ queryKey: ['doc', deletedDocId] })
      // 문서 리스트 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['docs', projectId] })
      toast.success("문서가 삭제되었습니다")
    },
    onError: (error) => {
      console.error('Failed to delete doc:', error)
      toast.error("문서 삭제에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

