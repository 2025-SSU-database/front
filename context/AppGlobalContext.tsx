import { useProject } from "@/hooks/useProject"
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
  const { projects, getSelectedProject } = useProject(orgID)

  const value = {
    orgID,
    projects: projects.data ?? new Map(),
    selectedProjectID,
    setSelectedProjectID,
    getSelectedProject
  }

  useEffect(() => {
    if(loading) {
      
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