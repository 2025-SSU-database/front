'use client'

import { useProjectDocument } from "@/hooks/project"
import { useParams } from "next/navigation"

const Page = () => {
  const { projectId } = useParams<{projectId: string}>()
  const { data: projectDocument, isLoading, error } = useProjectDocument(projectId)
  
  if(!projectId) return <div> select project </div>

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[1200px]">
        {projectDocument?.content}
      </div>
    </div> 
  )
}

export default Page