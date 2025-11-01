'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * localhost 환경 확인 (클라이언트 사이드)
 */
function isLocalhostEnvClient(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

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
  const isLocalhost = isLocalhostEnvClient();

  // localhost 환경에서는 자동으로 더미 세션 활성화
  useEffect(() => {
    if (isLocalhost && status === 'unauthenticated') {
      // localhost 환경에서는 자동으로 더미 세션 생성
      // JWT callback에서 더미 토큰이 생성되도록 강제 새로고침
      // 하지만 더미 세션은 middleware에서 자동 생성되므로 여기서는 처리하지 않음
    }
  }, [isLocalhost, status]);

  /**
   * Cognito 로그인 (localhost 환경에서는 더미 세션으로 대체)
   */
  const login = async () => {
    if (isLocalhost) {
      // localhost 환경에서는 더미 Credentials Provider로 로그인
      await signIn('dummy', { redirect: false });
    } else {
      await signIn('cognito');
    }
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

