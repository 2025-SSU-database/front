'use client';

import { useAuth } from '@/hooks/auth/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { protocol, rootDomain } from '@/lib/utils/host';

const ClientLogin = () => {
  const { login, isLoading, isAuthenticated, session } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/workspace';

  useEffect(() => {
    console.log('🔍 ClientLogin - 상태 확인:', {
      isLoading,
      isAuthenticated,
      hasSession: !!session,
      sessionSubdomain: session?.user?.subdomain,
      sessionUser: session?.user,
    });

    if (!isLoading && isAuthenticated && session) {
      console.log('✅ 로그인 완료');
      console.log("📋 callbackUrl:", callbackUrl);

      // 회원가입이 필요한 경우 회원가입 페이지로 리다이렉트
      if (session.needsSignup) {
        console.log('🔄 회원가입이 필요한 경우 회원가입 페이지로 리디렉션');
        router.push('/signup');
        return;
      }

      // TODO 워크스페이스가 없는 경우 회원가입으로 진행
      if (!session.user?.subdomain) {
        console.log('🔄 워크스페이스가 없는 경우 회원가입으로 리디렉션');
        router.push('/signup');
        return;
      }
      
      if (session.user?.subdomain) {
        console.log("📋 session.user.subdomain:", session.user.subdomain);
        
        const subdomain = session.user.subdomain;
        const targetHost = `${subdomain}.${rootDomain}`;

        // callbackUrl이 있으면 사용, 없으면 /projects
        const targetPath = callbackUrl || '/projects';
        const targetUrl = `${protocol}://${targetHost}${targetPath}`;
        console.log('🔄 워크스페이스 서브도메인으로 리디렉션:', targetUrl);
        window.location.href = targetUrl;
        return;
      }

      // 기본적으로 프로젝트 페이지로 이동
      console.log('🔄 기본 경로로 리디렉션:', callbackUrl);
      // router.push(callbackUrl);
    } else if (!isLoading && !isAuthenticated) {
      console.log('⚠️ 로그인되지 않음');
    } 
  }, [
    isLoading, 
    isAuthenticated, 
    session, 
    router, 
    callbackUrl
  ]);

  if (isAuthenticated && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin mx-auto" />
            <p style={{ color: '#4b5563' }}>로그인 완료! 리다이렉트 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
      <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold" style={{ color: '#111827' }}>Zenior</h1>
          <p style={{ color: '#4b5563' }}>프로젝트 관리를 쉽게</p>
        </div>

        <div className="space-y-4">
          <Button onClick={login} disabled={isLoading} className="w-full" size="lg">
            {isLoading ? '로그인 중...' : 'AWS Cognito로 로그인'}
          </Button>
        </div>

        <div className="text-center text-sm" style={{ color: '#4b5563' }}>
          <p>로그인 버튼을 클릭하면 AWS Cognito 인증 페이지로 이동합니다.</p>
        </div>
      </Card>
    </div>
  );
}

export default ClientLogin;


