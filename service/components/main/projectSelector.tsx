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

interface ProjectSelectorProps {
  projectId?: string
  projectName?: string
}

export const ProjectSelector = ({ projectId, projectName }: ProjectSelectorProps) => {
  const router = useRouter()

  const handleViewAllProjects = () => {
    router.push('/projects')
  }

  const displayName = projectName || (projectId ? "Loading..." : "프로젝트를 선택해주세요")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2">
          <span className="text-sm text-muted-foreground">{displayName}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[250px]">
        {projectId ? (
          <>
            <DropdownMenuLabel>Current Project</DropdownMenuLabel>
            <div className="px-2 pb-1 text-xs text-muted-foreground truncate">{projectId}</div>
            <DropdownMenuSeparator />
          </>
        ) : (
          <DropdownMenuLabel>프로젝트를 선택해주세요</DropdownMenuLabel>
        )}
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleViewAllProjects}>
            View All Projects
          </DropdownMenuItem>
          {/* TODO: Add recent projects list */}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

