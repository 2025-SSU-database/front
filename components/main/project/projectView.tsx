import { ProjectDetailView } from "./projectDetail"
import { ProjectList } from "./projectList"

export const ProjectView = () => {
  return (
    <div className="flex flex-row flex-1">
      <ProjectList/>
      <ProjectDetailView/>
    </div>
  )
}