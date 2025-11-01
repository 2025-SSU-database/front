import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Doc, DocPayload } from "@/types/doc"

const createDoc = async (payload: DocPayload): Promise<Doc> => {
  // TODO: API 호출로 교체
  // const response = await fetch('/api/docs', { method: 'POST', body: JSON.stringify(payload) })
  // return response.json()
  
  // 임시 더미 데이터 반환
  return {
    id: Date.now(), // 임시 ID
    ...payload,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useCreateDoc = (projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Doc, Error, DocPayload>({
    mutationFn: createDoc,
    onSuccess: () => {
      // 문서 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['docs', projectId] })
    },
    onError: (error) => {
      console.error('Failed to create doc:', error)
    },
  })
}

