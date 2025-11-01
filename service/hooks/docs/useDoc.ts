import { Doc, DocType } from "@/types/doc"
import { useQuery } from "@tanstack/react-query"

export const useDoc = (docId: number) => {    
  
  return useQuery<Doc>({
    queryKey: ['doc', docId],
    queryFn: () => {
      return {
        id: docId,
        title: 'test doc',
        status: 1,
        url: 'https://example.com/doc',
        type: DocType.MEETING_NOTE,
        participants: [1, 2],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    },
  })
}

