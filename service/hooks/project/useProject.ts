import { ProjectSummary } from "@/types/project"
import { useQuery } from "@tanstack/react-query"
import { dummyProjects } from "@/lib/dummy/dummy-projects"

const convertListToMap = (projects: ProjectSummary[]) => {
  let t: Map<string, ProjectSummary> = new Map()

  for(const p of projects) {
    t.set(p.id, p)
  }

  return t
}

export const useProjects = (orgID: string) => {
  const projects = useQuery({
    queryKey: ['projects', orgID],
    queryFn: async () => {
      // TODO: API 호출로 교체
      // const response = await fetch(`/api/organizations/${orgID}/projects`)
      // const data = await response.json()
      // return convertListToMap(data)
      
      // 임시 더미 데이터 반환
      const projectSummaries: ProjectSummary[] = dummyProjects.map(p => ({
        id: p.id,
        name: p.name,
        updatedAt: p.createdAt,
      }))

      return convertListToMap(projectSummaries)
    }
  })

  return {
    projects,
  }
}

// 하위 호환성을 위한 alias
// TODO ?
export const useProject = useProjects