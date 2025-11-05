'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

/**
 * useAuth Hook
 * 
 * 인증 관련 기능을 제공하는 커스텀 훅입니다.
 * 
 * @example
 * ```tsx
 * const { user, isLoading, isAuthenticated, login, logout } = useAuth();
 * 
 * // 로그인
 * await login();
 * 
 * // 로그아웃
 * await logout();
 * ```
 */
export function useAuth() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const isLoading = status === 'loading';
  const isAuthenticated = status === 'authenticated';

  /**
   * Cognito 로그인 (모든 환경에서 실제 인증 사용)
   */
  const login = async () => {
    await signIn('cognito');
  };

  /**
   * 로그아웃
   */
  const logout = async () => {
    await signOut({ 
      callbackUrl: '/',
      redirect: true,
    });
  };

  /**
   * 보호된 페이지로 이동
   * 인증되지 않은 경우 로그인 페이지로 리다이렉트
   */
  const requireAuth = (redirectTo?: string) => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo || '/login');
    }
  };

  return {
    user: session?.user,
    session,
    isLoading,
    isAuthenticated,
    login,
    logout,
    requireAuth,
  };
}

