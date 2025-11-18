'use client'

import { useMemo, useState } from "react"
import { ChevronDown, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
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
import { useWorkspaceProfile } from "@/hooks/workspace/useWorkspaceProfile"
import { WorkspaceProfile } from "@/types/workspace"
import { CreateWorkspaceSheet } from "./workspace/CreateWorkspaceSheet"
import { useAppGlobalContext } from "@/context/AppGlobalContext"

export const WorkspaceSelector = () => {
  const router = useRouter()
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)

  const { data: workspaces, isLoading } = useWorkspaceProfile()
  const { selectedWorkspaceID, setSelectedWorkspaceID } = useAppGlobalContext()

  const handleWorkspaceChange = (workspace: WorkspaceProfile) => {
    setSelectedWorkspaceID(workspace.id)
    router.push(`/workspace/${workspace.id}`)
  }

  const getInitials = useMemo(
    () => (name: string): string => {
      const words = name.trim().split(/\s+/)

      if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase()
      }

      return words
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase()

  }, [selectedWorkspaceID])  

  // 로딩 중
  if (isLoading) {
    return (
      <Button variant="ghost" className="gap-2 px-2" disabled>
        <div className="w-8 h-8 rounded bg-muted animate-pulse" />
        <span className="text-sm font-medium">로딩 중...</span>
      </Button>
    )
  }

  // 워크스페이스가 없는 경우
  if (!workspaces || workspaces.length === 0) {
    return (
      <>
        <Button 
          variant="ghost" 
          className="gap-2 px-2"
          onClick={() => setIsCreateSheetOpen(true)}
        >
          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-sm font-medium">
            <Plus className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium text-muted-foreground">
            워크스페이스가 없습니다
          </span>
        </Button>
        <CreateWorkspaceSheet 
          open={isCreateSheetOpen}
          onOpenChange={setIsCreateSheetOpen}
        />
      </>
    )
  }
  
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2 px-2">
            <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
              {getInitials(workspaces.find(workspace => workspace.id === selectedWorkspaceID)?.name ?? '')}
            </div>
            <span className="text-sm font-medium">{workspaces.find(workspace => workspace.id === selectedWorkspaceID)?.name ?? ''}</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[280px] bg-white">
          <DropdownMenuLabel>워크스페이스</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {workspaces.map((workspace) => (
              <DropdownMenuItem 
                key={workspace.id}
                onClick={() => handleWorkspaceChange(workspace)}
                className="gap-2"
              >
                <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                  {getInitials(workspace.name)}
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">{workspace.name}</span>
                  <span className="text-xs text-muted-foreground">{workspace.id}</span>
                </div>
                {workspace.id === workspaces[0].id && (
                  <span className="text-xs text-primary">✓</span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setIsCreateSheetOpen(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>워크스페이스 생성</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateWorkspaceSheet 
        open={isCreateSheetOpen}
        onOpenChange={setIsCreateSheetOpen}
      />
    </>
  )
}

