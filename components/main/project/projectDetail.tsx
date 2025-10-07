import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { TeamList } from "../team/teamList"
import { ProjectNavigation } from "./projectNavigation"
import { Timeline } from "../timeline/timeline"

export const ProjectDetailView = () => {
  const { getSelectedProject, selectedProjectID } = useAppGlobalContext()
  
  if(!selectedProjectID) return <div> select project </div>

  const selectedProject = getSelectedProject(selectedProjectID)
  return (
    <div className="flex-1">
      <ProjectNavigation selectedProject={selectedProject}/>
      <Timeline selectedProject={selectedProject}/>
    </div>
  )
}