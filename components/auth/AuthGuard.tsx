'use client';

import { useRequireAuth } from '@/hooks/auth/useRequireAuth';
import { ReactNode } from 'react';

/**
 * AuthGuard Component
 * 
 * 자식 컴포넌트를 렌더링하기 전에 인증을 확인합니다.
 * 인증되지 않은 사용자는 로딩 화면을 보게 됩니다.
 * 
 * @example
 * ```tsx
 * <AuthGuard>
 *   <ProtectedContent />
 * </AuthGuard>
 * ```
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useRequireAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin mx-auto" />
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // useRequireAuth가 자동으로 리다이렉트를 처리합니다
    return null;
  }

  return <>{children}</>;
}

