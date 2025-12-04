'use client'

import { isDevEnv } from "@/lib/utils/env"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { useState } from "react"
import { ZeniorPanel } from "@/components/zenior/chat/zenior-panel"
import { WorkspaceSelector } from "@/components/main/workspaceSelector"
import { ProjectSelector } from "@/components/main/projectSelector"
import { useRouter } from "next/navigation"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { House, PanelRight } from "lucide-react"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Sidebar } from "@/components/sidebar"

const MainPanel = ({ children }: { children: React.ReactNode }) => {
  return (
    <ResizablePanel defaultSize={70} minSize={50} className="overflow-hidden">
      {children}
    </ResizablePanel>
  )
}

const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const router = useRouter()
  const { selectedWorkspaceID } = useAppGlobalContext()
  const toggleChatPosition = () => {
    // 추후 구현 예정
  }

  if (!selectedWorkspaceID && !isDevEnv()) return <div>잘못된 접근입니다.</div>

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="h-full">
        <Sidebar/>
        <MainPanel>
          {children}
        </MainPanel>
        <ResizableHandle withHandle />
        <ZeniorPanel toggleChatPosition={toggleChatPosition} />

      </ResizablePanelGroup>
    </div>
  )
}

export default ClientLayout