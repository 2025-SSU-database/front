'use client'

import { useParams } from "next/navigation"
import { ChatInput } from "@/components/ui/chat-input"

const Page = () => {
  const { projectId } = useParams<{projectId: string}>()
  
  if(!projectId) return <div> select project </div>

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[1200px]">
        쇼피파이 클론 프로젝트
      </div>
    </div> 
  )
}

export default Page