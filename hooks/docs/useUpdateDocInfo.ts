import { useMutation, useQueryClient } from "@tanstack/react-query"
import { DocUpdatePayload } from "@/types/doc"

const updateDocInfo = async (doc: DocUpdatePayload): Promise<string> => {
  // TODO: API 호출로 교체
  // const response = await fetch(`/api/docs/${doc.id}/info`, { 
  //   method: 'PATCH', 
  //   body: JSON.stringify(doc) 
  // })
  // return response.json()
  
  return 'success'
}

export const useUpdateDocInfo = (docId: number) => {
  const queryClient = useQueryClient()

  return useMutation<string, Error, DocUpdatePayload>({
    mutationFn: updateDocInfo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doc', docId] })
    },
    onError: (error) => {
      console.error('Failed to update doc info:', error)
    },
  })
}

