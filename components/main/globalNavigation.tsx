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

interface GlobalNavigationProps {
  projectId?: string
  projectName?: string
}

export const GlobalNavigation = ({ projectId, projectName }: GlobalNavigationProps) => {
  return (
    <div className="w-full flex flex-row items-center justify-between px-4 py-2">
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
            <DropdownMenuItem>
              Profile
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator/>
          <DropdownMenuGroup>
            <DropdownMenuItem >
              Settings
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator/>
          <DropdownMenuGroup>
            <DropdownMenuItem>
              Logout
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}