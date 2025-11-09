'use client'

import { GlobalNavigation } from "@/components/main/globalNavigation"
import { useParams } from "next/navigation"
import Providers from "./providers"
import { isDevEnv } from "@/lib/utils/env"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { useState } from "react"
import { ZeniorPanel } from "@/components/zenior/chat/zenior-panel"

const MainPanel = ({ children }: { children: React.ReactNode }) => {
  return (
    <ResizablePanel defaultSize={70} minSize={50} className="overflow-hidden">
      {children}
    </ResizablePanel>
  )
}

const ClientLayout = ({ children, workspaceId }: { children: React.ReactNode, workspaceId: string | null }) => {
  const { projectId } = useParams<{projectId: string}>()
  const [chatPosition, setChatPosition] = useState<'left' | 'right'>('left')

  const toggleChatPosition = () => {
    setChatPosition(prev => prev === 'left' ? 'right' : 'left')
  }

  if(!workspaceId && !isDevEnv()) return <div>잘못된 접근입니다.</div>

  return (
    <Providers workspaceId={workspaceId ?? 'workspace'}>
      <GlobalNavigation 
        projectId={projectId} 
      />
      <ResizablePanelGroup direction="horizontal" className="h-full">
      {chatPosition === 'left' ? (
          <>
            <ZeniorPanel toggleChatPosition={toggleChatPosition} />
            <ResizableHandle withHandle />
            <MainPanel>
              {children}
            </MainPanel>
          </>
        ) : (
          <>
            <MainPanel>
              {children}
            </MainPanel>
            <ResizableHandle withHandle />  
            <ZeniorPanel toggleChatPosition={toggleChatPosition} />
          </>
        )}
      </ResizablePanelGroup> 
    </Providers>
  )
}

export default ClientLayout