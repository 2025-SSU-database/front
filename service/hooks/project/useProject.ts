import { dummyProjects } from "@/lib/dummy/dummy-projects"
import { Project } from "@/types/project"
import { useQuery } from "@tanstack/react-query"

const convertListToMap = (projects: Project[]) => {
  let t: Map<string, Project> = new Map()

  for(const p of projects) {
    t.set(p.id, p)
  }

  return t
}

export const useProject = (orgID: string) => {
  const projects = useQuery({
    queryKey: ['projects', orgID],
    queryFn: () => {
      const result: Project[] = dummyProjects

      return convertListToMap(result)
    }
  })

  return {
    projects,

  }
}