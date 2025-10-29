'use client'

import Image from "next/image"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "../ui/dropdown-menu"
import { ProjectSelector } from "./projectSelector"
import { useRouter } from "next/navigation"

interface GlobalNavigationProps {
  projectId?: string
  projectName?: string
}

export const GlobalNavigation = ({ projectId, projectName }: GlobalNavigationProps) => {
  const router = useRouter()

  const handleLogout = () => {

  }
  return (
    <header className="w-full flex flex-row items-center justify-between px-4 py-2 sticky top-0 left-0 right-0 z-50">
      <div className="flex items-center gap-3">
        <Link href="/projects">
          <Image src="/images/logo.png" alt="Zenior" width={40} height={20}/>
        </Link>
        {projectId && (
          <ProjectSelector projectId={projectId} projectName={projectName} />
        )}
      </div>
    
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="cursor-pointer">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>Z</AvatarFallback>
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
            <DropdownMenuItem onSelect={handleLogout}>
              Logout
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}