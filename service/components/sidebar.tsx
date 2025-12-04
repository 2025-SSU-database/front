import { House, PanelRight } from "lucide-react"
import { ProjectSelector } from "./main/projectSelector"
import { ResizableHandle, ResizablePanel } from "./ui/resizable"
import { WorkspaceSelector } from "./main/workspaceSelector"
import { useRouter } from "next/navigation"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useState } from "react"

export const Sidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  
  const router = useRouter()
  const { selectedWorkspaceID } = useAppGlobalContext()

  return (
    <div className="flex flex-col h-full bg-gray-100">
      <div className="w-full flex justify-between items-center p-2 border-b">
        {sidebarOpen && <h1 className="text-2xl font-bold">Zenior</h1>}
        <button onClick={() => setSidebarOpen(!sidebarOpen)}>
          <PanelRight />
        </button>
      </div>
      {sidebarOpen && (
        <div className="flex flex-row h-full">
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <div className="flex flex-col h-full bg-background">
              <div className="p-4">
                <WorkspaceSelector />
                <button 
                  className="flex flex-row gap-2"
                  onClick={() => router.push(`/workspace/${selectedWorkspaceID}`)}
                >
                  <House />
                  Home
                </button>
              </div>
              
              {/* 하단: 프로젝트 리스트 */}
              <div className="flex-1 overflow-y-auto">
                <ProjectSelector />
              </div>
            </div>
          </ResizablePanel>
          <ResizableHandle />
        </div>
      )}
    </div>
  )
}