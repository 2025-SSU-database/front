import { dummyProjects } from "@/lib/dummy/dummy-projects"
import { Project } from "@/types/project"
import { useQuery, UseQueryResult } from "@tanstack/react-query"

export const useProject = (orgID: string) => {

  const convertListToMap = (projects: Project[]) => {
    let t: Map<string, Project> = new Map()

    for(const p of projects) {
      t.set(p.id, p)
    }

    return t
  }

  const projects = useQuery({
    queryKey: ['projects', orgID],
    queryFn: () => {
      const result: Project[] = dummyProjects

      return convertListToMap(result)
    }
  })

  const getSelectedProject = (projectID: string) => {

    if(!projects.data) throw Error('project data were not load')

    const project = projects.data.get(projectID)
    
    if(!project) throw Error('project not found')

    return project
  }

  return {
    projects,
    getSelectedProject
  }
}