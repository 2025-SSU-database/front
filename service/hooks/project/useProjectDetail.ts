import { Project } from "@/types/project"
import { useQuery } from "@tanstack/react-query"
import { dummyProjects } from "@/lib/dummy/dummy-projects"

export const useProjectDetail = (projectId: string) => {    
  
  return useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: async () => {
      // TODO: API 호출로 교체
      // const response = await fetch(`/api/projects/${projectId}`)
      // return response.json()
      
      // 임시 더미 데이터 반환
      const project = dummyProjects.find(p => p.id === projectId)
      
      if (!project) {
        throw new Error('Project not found')
      }
      
      return {
        ...project,
        updatedAt: project.createdAt, // 더미에서는 createdAt을 updatedAt으로 사용
      }
    },
    enabled: !!projectId, // projectId가 있을 때만 쿼리 실행
  })
}

