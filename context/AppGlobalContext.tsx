import { useProject } from "@/hooks/project/useProject"
import { Project } from "@/types/project"
import { createContext, Dispatch, SetStateAction, useContext, useEffect, useState } from "react"

interface AppGlobalContextType {
  orgID: string

  projects: Map<string, Project>
  selectedProjectID: string | null,
  setSelectedProjectID: Dispatch<SetStateAction<string | null>>
  getSelectedProject: (projectID: string) => Project
}
const initialState: AppGlobalContextType = {
  orgID: 'id',

  projects: new Map(),
  selectedProjectID: null,
  setSelectedProjectID: () => {},
  getSelectedProject: (projectID: string) => ({} as Project)
}

const AppGlobalContext = createContext<AppGlobalContextType>(initialState)

export const AppGlobalContextProvider = ({ children, orgID } : { children: React.ReactNode, orgID: string}) => {

  // state
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProjectID, setSelectedProjectID] = useState<string | null>(null)

  //hooks
  const { projects } = useProject(orgID)

  const getSelectedProject = (projectID: string) => {

    if(!projects.data) throw Error('project data were not load')

    const project = projects.data.get(projectID)
    
    if(!project) throw Error('project not found')

    return project
  }
  
  const value = {
    orgID,
    projects: projects.data ?? new Map(),
    selectedProjectID,
    setSelectedProjectID,
    getSelectedProject
  }

  useEffect(() => {
    if(loading && projects.data) {
      setLoading(false)
    }
  }, [projects.data])

  if(loading) return <div>loading</div>

  return (
    <AppGlobalContext.Provider value={value}>
      {children}
    </AppGlobalContext.Provider>
  )
}

export const useAppGlobalContext = () => {
  return useContext(AppGlobalContext)
}