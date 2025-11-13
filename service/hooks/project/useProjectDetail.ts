import { Project } from "@/types/project"
import { useQuery } from "@tanstack/react-query"
import { getProject } from "@/lib/api/project/client"

export const useProjectDetail = (workspaceId: string, projectId: string) => {    
  
  return useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: () => getProject(workspaceId, projectId),
    enabled: !!projectId, // projectId가 있을 때만 쿼리 실행
  })
}

