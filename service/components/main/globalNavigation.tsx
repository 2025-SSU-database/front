'use client'

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from "../ui/dropdown-menu"
import { ProjectSelector } from "./projectSelector"
import { WorkspaceSelector } from "./workspaceSelector"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { Sun, Moon, Monitor } from "lucide-react"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useAuth } from "@/hooks/auth/useAuth"

interface GlobalNavigationProps {
  projectId?: string
}

export const GlobalNavigation = ({ projectId }: GlobalNavigationProps) => {
  const router = useRouter()
  const { setTheme } = useTheme()
  const { workspaceId } = useAppGlobalContext()
  const { logout } = useAuth()
  
  const handleLogout = () => {
    logout()
  }

  return (
    <header className="w-full flex flex-row items-center justify-between px-6 py-3 sticky top-0 left-0 right-0 z-50 border-b bg-background">
      <div className="flex items-center gap-4">
        <WorkspaceSelector 
          workspaceId={workspaceId ?? 'workspace'} 
          workspaceName={workspaceId ?? 'workspace'}
        />
        <ProjectSelector projectId={projectId} />
      </div>
    
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="cursor-pointer">
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => router.push('/settings/profile')}>
              Profile
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator/>
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => router.push('/account/settings')}>
              Account Settings
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator/>
          <DropdownMenuGroup>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Sun className="mr-2 h-4 w-4" />
                Theme
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onSelect={() => setTheme('light')}>
                  <Sun className="mr-2 h-4 w-4" />
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setTheme('dark')}>
                  <Moon className="mr-2 h-4 w-4" />
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setTheme('system')}>
                  <Monitor className="mr-2 h-4 w-4" />
                  System
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem onSelect={handleLogout}>
              Logout
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}