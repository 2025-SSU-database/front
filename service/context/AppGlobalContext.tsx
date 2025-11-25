import { useProject } from "@/hooks/project/useProject"
import { Project, ProjectSummary } from "@/types/project"
import { WorkspaceProfile } from "@/types/workspace"
import { useParams } from "next/navigation"
import { createContext, Dispatch, SetStateAction, useContext, useEffect, useState } from "react"

interface AppGlobalContextType {
  workspaceId: string

  projects: Project[]
  selectedProjectID: number | null,
  setSelectedProjectID: Dispatch<SetStateAction<number | null>>
  getSelectedProject: (projectID: number) => Project

  selectedWorkspaceID: string | null,
  setSelectedWorkspaceID: Dispatch<SetStateAction<string | null>>
}
const initialState: AppGlobalContextType = {
  workspaceId: '',

  projects: [],
  selectedProjectID: null,
  setSelectedProjectID: () => {},
  getSelectedProject: (projectID: number) => ({} as Project),

  selectedWorkspaceID: null,
  setSelectedWorkspaceID: () => {}
}

const AppGlobalContext = createContext<AppGlobalContextType>(initialState)

export const AppGlobalContextProvider = ({ children } : { children: React.ReactNode }) => {
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  // state
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProjectID, setSelectedProjectID] = useState<number | null>(null)
  const [selectedWorkspaceID, setSelectedWorkspaceID] = useState<string | null>(null)

  //hooks
  const { projects } = useProject(workspaceId)

  // URL 파라미터가 변경될 때 state 업데이트
  useEffect(() => {
    if (workspaceId) {
      setSelectedWorkspaceID(workspaceId)
    }
  }, [workspaceId])

  useEffect(() => {
    if (projectId) {
      const projectIdNum = Number(projectId)
      if (!isNaN(projectIdNum)) {
        setSelectedProjectID(projectIdNum)
      }
    } else {
      setSelectedProjectID(null)
    }
  }, [projectId])

  const getSelectedProject = (projectID: number) => {

    if(!projects.data) throw Error('project data were not load')

    const project = projects.data.find((value) => value.id === Number(projectID))
    
    if(!project) throw Error('project not found')

    return project
  }

  const value = {
    workspaceId,
    projects: projects.data ?? [],
    selectedProjectID,
    setSelectedProjectID,
    getSelectedProject,
    selectedWorkspaceID,
    setSelectedWorkspaceID
  }

  useEffect(() => {
    if(loading) {
      setLoading(false)
    }
  }, [projects.data])

  if(loading) return <div>app global context loading</div>

  return (
    <AppGlobalContext.Provider value={value}>
      {children}
    </AppGlobalContext.Provider>
  )
}

export const useAppGlobalContext = () => {
  return useContext(AppGlobalContext)
}