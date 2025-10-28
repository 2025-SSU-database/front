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
  projectId: string
  projectName?: string
}

export const ProjectSelector = ({ projectId, projectName = "Loading..." }: ProjectSelectorProps) => {
  const router = useRouter()

  const handleProjectChange = (newProjectId: string) => {
    router.push(`/projects/${newProjectId}/project`)
  }

  const handleViewAllProjects = () => {
    router.push('/projects')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2">
          <span className="font-semibold">{projectName}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[250px]">
        <DropdownMenuLabel>Current Project</DropdownMenuLabel>
        <DropdownMenuSeparator />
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

