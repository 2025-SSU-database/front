'use client'

import { ChevronDown } from "lucide-react"
import { useRouter } from "next/navigation"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuGroup, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { useAppGlobalContext } from "@/context/AppGlobalContext"

interface ProjectSelectorProps {
  projectId?: string
}

export const ProjectSelector = ({ projectId }: ProjectSelectorProps) => {
  const router = useRouter()

  const { projects } = useAppGlobalContext()
  const handleViewAllProjects = () => {
    router.push('/workspace')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2">
          <span className="text-sm text-muted-foreground">{projects.get(projectId ?? '')?.name ?? '프로젝트를 선택해주세요'}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[250px]">
        {
          [...projects].map(([key, value]) => (
            <DropdownMenuItem key={key} onClick={() => router.push(`/workspace/${key}`)}>
              <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                {value.name.charAt(0)}
              </div>
              <div className="flex flex-col flex-1">
                <span className="font-medium">{value.name}</span>
              </div>
            </DropdownMenuItem>
          ))
        } 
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

