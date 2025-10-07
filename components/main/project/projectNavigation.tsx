import { Project } from "@/types/project"

interface ProjectNavigationProps {
  selectedProject: Project
}
export const ProjectNavigation = ({ selectedProject }: ProjectNavigationProps) => {
  return (
    <div className="border-b-1">
            
      {selectedProject.name}
      
    </div>
  )
}