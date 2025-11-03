'use client'

import { ChevronDown } from "lucide-react"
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

interface WorkspaceSelectorProps {
  workspaceId: string
  workspaceName?: string
}

export const WorkspaceSelector = ({ workspaceId, workspaceName }: WorkspaceSelectorProps) => {
  const router = useRouter()

  // TODO: 실제 워크스페이스 목록을 가져오는 로직 필요
  const workspaces = [
    { id: workspaceId, name: workspaceName || workspaceId, initials: getInitials(workspaceName || workspaceId) }
  ]

  const handleWorkspaceChange = (workspace: typeof workspaces[0]) => {
    // TODO: 워크스페이스 변경 로직 (예: subdomain 변경)
    const newUrl = `${window.location.protocol}//${workspace.id}.${window.location.host.split('.').slice(1).join('.')}`
    window.location.href = newUrl
  }

  const currentInitials = getInitials(workspaceName || workspaceId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2">
          <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
            {currentInitials}
          </div>
          <span className="text-sm font-medium">{workspaceName || workspaceId}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[280px]">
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
                {workspace.initials}
              </div>
              <div className="flex flex-col flex-1">
                <span className="font-medium">{workspace.name}</span>
                <span className="text-xs text-muted-foreground">{workspace.id}</span>
              </div>
              {workspace.id === workspaceId && (
                <span className="text-xs text-primary">✓</span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/workspaces')}>
          모든 워크스페이스 보기
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/)
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase()
  }
  return words
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase()
}

