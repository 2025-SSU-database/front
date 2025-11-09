'use client'

import { useProjects } from "@/hooks/project/useProject"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useRouter } from "next/navigation"

const Page = () => {
  const { workspaceId } = useAppGlobalContext()
  const {projects} = useProjects(workspaceId)

  const router = useRouter()

  const handleSelectProject = (projectId: string) => {
    router.push(`/workspace/${projectId}`)
  }

  if(!projects.data) return <div>loading</div>

  return (
    <div>
      <div>
        {[...projects.data].map(([key, value]) => (
          <div key={key} onClick={() => handleSelectProject(key)}>{value.name}</div>
        ))}
      </div>
    </div>
  )
}

export default Page