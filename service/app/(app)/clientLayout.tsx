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
  const [chatPosition, setChatPosition] = useState<'left' | 'right'>('left')

  const toggleChatPosition = () => {
    setChatPosition(prev => prev === 'left' ? 'right' : 'left')
  }

  if(!workspaceId && !isDevEnv()) return <div>잘못된 접근입니다.</div>

  return (
    <Providers>
      <div className="flex flex-col h-screen overflow-hidden">
        <GlobalNavigation />
        <div className="flex-1 min-h-0 overflow-hidden">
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
        </div>
      </div>
    </Providers>
  )
}

export default ClientLayout