'use client'

import { useSprints } from "@/hooks/sprint/useSprints"
import { useParams } from "next/navigation"

const Page = () => {
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  const { data: sprints } = useSprints(workspaceId, projectId)
  return (
    <div>
      {sprints?.map((sprint) => (
        <div key={sprint.id}>{sprint.name}</div>
      ))}
    </div>
  )
}

export default Page