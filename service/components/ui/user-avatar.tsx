'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getGradient, cn } from '@/lib/utils'
import { User } from 'next-auth'
import { User as UserIcon } from 'lucide-react'

interface UserAvatarProps {
  user?: Partial<User> | null
  className?: string
  /**
   * If true, displays a dotted border circle when no user is provided,
   * instead of the default fallback with initials '?'
   */
  showUnassigned?: boolean
}

export function UserAvatar({ user, className, showUnassigned = false }: UserAvatarProps) {
  if (!user && showUnassigned) {
    return (
      <div className={cn("h-8 w-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-transparent", className)}>
        <UserIcon className="w-4 h-4" />
      </div>
    )
  }

  const name = user?.name || user?.email || '?'
  const initials = name.slice(0, 2).toUpperCase()
  const gradientClass = getGradient(user?.email || user?.name || '')

  return (
    <Avatar className={cn("h-8 w-8", className)}>
      <AvatarImage src={user?.image || ''} alt={name} />
      <AvatarFallback className={cn("text-white text-xs font-medium", gradientClass)}>
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
