'use client'

import { useProjects } from "@/hooks/project/useProject"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useRouter } from "next/navigation"

const Page = () => {
  const { workspaceId } = useAppGlobalContext()
  const {projects} = useProjects(workspaceId)

  const router = useRouter()

  const handleSelectProject = (projectId: number) => {
    router.push(`/workspace/${workspaceId}/project/${projectId}`)
  }

  if(!projects.data) return <div>project loading</div>

  return (
    <div>
      <div>
        {projects.data.map((value) => (
          <div key={value.id} onClick={() => handleSelectProject(value.id)}>{value.name}</div>
        ))}
      </div>
    </div>
  )
}

export default Page