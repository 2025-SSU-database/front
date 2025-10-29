'use client';

import { useAuth } from '@/hooks/auth/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Login Page
 * 
 * Cognito를 통한 로그인 페이지입니다.
 */
export default function LoginPage() {
  const { login, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/projects';

  // 로그인 성공 시 자동 리다이렉트
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      console.log('✅ 로그인 확인됨, 리다이렉트:', callbackUrl);
      router.push(callbackUrl);
    }
  }, [isLoading, isAuthenticated, router, callbackUrl]);

  // 로그인 확인 중
  if (isAuthenticated && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md p-8 space-y-6">
          <div className="text-center space-y-4">
            <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin mx-auto" />
            <p className="text-gray-600">로그인 완료! 리다이렉트 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Zenior</h1>
          <p className="text-gray-600">
            프로젝트 관리를 쉽게
          </p>
        </div>

        <div className="space-y-4">
          <Button
            onClick={login}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? '로그인 중...' : 'AWS Cognito로 로그인'}
          </Button>
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>
            로그인 버튼을 클릭하면 AWS Cognito 인증 페이지로 이동합니다.
          </p>
        </div>
      </Card>
    </div>
  );
}

