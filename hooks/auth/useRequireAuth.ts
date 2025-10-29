'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useAuth';

/**
 * useRequireAuth Hook
 * 
 * 페이지 접근 시 인증을 강제하는 훅입니다.
 * 인증되지 않은 사용자는 자동으로 로그인 페이지로 리다이렉트됩니다.
 * 
 * @param redirectTo - 리다이렉트할 URL (기본값: '/login')
 * 
 * @example
 * ```tsx
 * export default function ProtectedPage() {
 *   const { user, isLoading } = useRequireAuth();
 *   
 *   if (isLoading) {
 *     return <div>Loading...</div>;
 *   }
 *   
 *   return <div>Welcome, {user?.email}</div>;
 * }
 * ```
 */
export function useRequireAuth(redirectTo = '/login') {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isLoading, isAuthenticated, router, redirectTo]);

  return {
    user,
    isLoading,
    isAuthenticated,
  };
}

