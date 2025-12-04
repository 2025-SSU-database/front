'use client'

import { useState, useEffect } from "react"
import { Plus, FolderOpen } from "lucide-react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "../ui/button"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { CreateProjectSheet } from "./project/CreateProjectSheet"
import { cn } from "@/lib/utils"

export const ProjectSelector = () => {
  const router = useRouter()
  const params = useParams<{projectId?: string}>()
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)

  const { projects, selectedWorkspaceID, selectedProjectID, setSelectedProjectID} = useAppGlobalContext()

  // URL 파라미터가 변경될 때 selectedProjectID 업데이트
  useEffect(() => {
    if (params.projectId) {
      const projectIdNum = Number(params.projectId)
      if (!isNaN(projectIdNum) && projectIdNum !== selectedProjectID) {
        setSelectedProjectID(projectIdNum)
      }
    } else if (selectedProjectID !== null) {
      setSelectedProjectID(null)
    }
  }, [params.projectId, selectedProjectID, setSelectedProjectID])

  const handleSelectProject = (projectId: number) => {
    setSelectedProjectID(projectId)
    router.push(`/workspace/${selectedWorkspaceID}/${projectId}`)
  }

  return (
    <div className="flex flex-col h-full">
      

      {/* 프로젝트 리스트 */}
      <div className="flex-1 overflow-y-auto">
        {projects.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              프로젝트가 없습니다
            </p>
            <Button 
              variant="outline" 
              size="sm"
              className="gap-2"
              onClick={() => setIsCreateSheetOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span>프로젝트 생성</span>
            </Button>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleSelectProject(project.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 rounded-md transition-colors",
                  "hover:bg-accent text-left group",
                  project.id === selectedProjectID 
                    ? "bg-accent text-accent-foreground" 
                    : "text-muted-foreground"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded flex items-center justify-center text-xs font-medium flex-shrink-0",
                  project.id === selectedProjectID
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground group-hover:bg-primary/10"
                )}>
                  {project.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "text-sm font-medium truncate",
                    project.id === selectedProjectID 
                      ? "text-foreground" 
                      : "text-foreground/80"
                  )}>
                    {project.name}
                  </p>
                </div>
                {project.id === selectedProjectID && (
                  <span className="text-primary">✓</span>
                )}
              </button>
            ))}
          </div>
        )}
        <div className="px-4 py-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-muted-foreground">새 프로젝트</h3>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => setIsCreateSheetOpen(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      

      <CreateProjectSheet 
        open={isCreateSheetOpen}
        onOpenChange={setIsCreateSheetOpen}
      />
    </div>
  )
}

