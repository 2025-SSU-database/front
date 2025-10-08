'use client'

import { ProjectNavigation } from "@/components/project/projectNavigation"
import { Timeline } from "@/components/timeline/timeline"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useParams } from "next/navigation"

const Page = () => {
  const { projectID } = useParams<{projectID: string}>()
  const { getSelectedProject } = useAppGlobalContext()
  
  if(!projectID) return <div> select project </div>

  const selectedProject = getSelectedProject(projectID)
  return (
    <div className="flex-1">
      <ProjectNavigation selectedProject={selectedProject}/>
      <Timeline selectedProject={selectedProject}/>
    </div>
  )
}

export default Page