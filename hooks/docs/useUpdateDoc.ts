import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Doc, DocUpdatePayload, DocType } from "@/types/doc"

const updateDoc = async (payload: DocUpdatePayload): Promise<Doc> => {
  // TODO: API 호출로 교체
  // const response = await fetch(`/api/docs/${payload.id}`, { 
  //   method: 'PATCH', 
  //   body: JSON.stringify(payload) 
  // })
  // return response.json()
  
  // 임시 더미 데이터 반환
  return {
    id: payload.id,
    title: payload.title || 'Updated Title',
    status: payload.status || 1,
    url: payload.url || 'https://example.com/doc',
    type: payload.type || DocType.MEETING_NOTE,
    participants: payload.participants || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useUpdateDoc = (projectId: string) => {
  const queryClient = useQueryClient()

  return useMutation<Doc, Error, DocUpdatePayload>({
    mutationFn: updateDoc,
    onSuccess: (data) => {
      // 특정 문서 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['doc', data.id] })
      // 문서 리스트도 무효화하여 리스트 업데이트
      queryClient.invalidateQueries({ queryKey: ['docs', projectId] })
    },
    onError: (error) => {
      console.error('Failed to update doc:', error)
    },
  })
}

