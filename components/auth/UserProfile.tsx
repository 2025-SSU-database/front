'use client';

import { useAuth } from '@/hooks/auth/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

/**
 * UserProfile Component
 * 
 * 사용자 프로필을 표시하고 로그인/로그아웃 버튼을 제공합니다.
 * 
 * @example
 * ```tsx
 * <UserProfile />
 * ```
 */
export function UserProfile() {
  const { user, isLoading, isAuthenticated, login, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
        <div className="h-4 w-24 bg-gray-200 animate-pulse rounded" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Button onClick={login} variant="default">
        로그인
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarImage src={user?.image} alt={user?.name || user?.email || ''} />
        <AvatarFallback>
          {user?.email?.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex flex-col">
        <span className="text-sm font-medium">
          {user?.name || user?.email}
        </span>
        <span className="text-xs text-gray-500">
          {user?.email}
        </span>
      </div>

      <Button onClick={logout} variant="outline" size="sm">
        로그아웃
      </Button>
    </div>
  );
}

