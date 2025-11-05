import { ProjectDocument } from "@/types/project"
import { useQuery } from "@tanstack/react-query"
import { dummyProjectDocuments } from "@/lib/dummy/dummy-project-document"

export const useProjectDocument = (projectDocumentId: string) => {
  
  return useQuery<ProjectDocument>({
    queryKey: ['projectDocument', projectDocumentId],
    queryFn: async () => {
      // TODO: API 호출로 교체
      // const response = await fetch(`/api/project-documents/${projectDocumentId}`)
      // return response.json()
      
      // 임시 더미 데이터 반환
      const projectDocument = dummyProjectDocuments.find(pd => pd.id === projectDocumentId)
      
      if (!projectDocument) {
        throw new Error('Project document not found')
      }
      
      return projectDocument
    },
    enabled: !!projectDocumentId, // projectDocumentId가 있을 때만 쿼리 실행
  })
}

