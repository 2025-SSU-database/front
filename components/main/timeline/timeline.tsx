import { Project } from "@/types/project"
import { TeamList } from "../team/teamList"

interface TimelineProps {
  selectedProject: Project
}
export const Timeline = ({ selectedProject }: TimelineProps) => {
  return (
    <div>
      <TeamList teams={selectedProject.teams} />
    </div>
  )
}