'use client'

import { useState, useEffect } from "react"
import { ChevronDown, Plus } from "lucide-react"
import { useRouter, useParams } from "next/navigation"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuGroup, 
  DropdownMenuItem, 
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { CreateProjectSheet } from "./project/CreateProjectSheet"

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

  const handleViewAllProjects = () => {
    router.push(`/workspace/${selectedWorkspaceID}`)
  }

  const handleSelectProject = (projectId: number) => {
    setSelectedProjectID(projectId)
    router.push(`/workspace/${selectedWorkspaceID}/project/${projectId}`)
  }

  // 프로젝트가 없는 경우
  if (projects.length === 0) {
    return (
      <>
        <Button 
          variant="ghost" 
          className="gap-2"
          onClick={() => setIsCreateSheetOpen(true)}
        >
          <Plus className="h-4 w-4" />
          <span className="text-sm text-muted-foreground">
            프로젝트가 없습니다
          </span>
        </Button>
        <CreateProjectSheet 
          open={isCreateSheetOpen}
          onOpenChange={setIsCreateSheetOpen}
        />
      </>
    )
  }
  const selectedProject = projects.find((value) => value.id === selectedProjectID) || 
    (params.projectId ? projects.find((value) => value.id === Number(params.projectId)) : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2">
            <span className="text-sm text-muted-foreground">
              {selectedProject?.name || '프로젝트를 선택해주세요'}
            </span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[250px] bg-white">
          <DropdownMenuLabel>프로젝트</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {projects.map((value) => (
              <DropdownMenuItem 
                key={value.id} 
                onClick={() => handleSelectProject(value.id)}
                className="gap-2"
              >
                <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                  {value.name.charAt(0)}
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">{value.name}</span>
                </div>
                {value.id === selectedProjectID && (
                  <span className="text-xs text-primary">✓</span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={handleViewAllProjects}>
              모든 프로젝트 보기
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setIsCreateSheetOpen(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              <span>프로젝트 생성</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateProjectSheet 
        open={isCreateSheetOpen}
        onOpenChange={setIsCreateSheetOpen}
      />
    </>
  )
}

