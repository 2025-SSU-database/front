
import { useQuery } from "@tanstack/react-query"
import { getProjects } from "@/lib/api/project/client"

export const useProjects = (orgID: string) => {
  const projects = useQuery({
    queryKey: ['projects', orgID],
    queryFn: () => getProjects(orgID),
    enabled: !!orgID
  })

  return {
    projects,
  }
}

// 하위 호환성을 위한 alias
// TODO ?
export const useProject = useProjects