'use client'

import { useParams } from "next/navigation"
import { GlobalNavigation } from "@/components/main/globalNavigation"
import { ChatInput } from "@/components/ui/chat-input"

const Layout = ({ children }: { children: React.ReactNode}) => {
  const { projectId } = useParams<{projectId: string}>()
  
  return (
    <div className="flex flex-col h-screen">
      <GlobalNavigation 
        projectId={projectId} 
        projectName={projectId ? `${projectId}` : undefined}
      />
      <div className="w-full flex flex-row flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  )
}

export default Layout