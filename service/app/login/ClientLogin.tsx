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
      sessionWorkspace: session?.workspace,
      sessionUser: session?.user,
    });

    if (!isLoading && isAuthenticated && session) {
      console.log('✅ 로그인 완료');
      console.log("📋 callbackUrl:", callbackUrl);
      
      // 리디렉션은 제거됨 - 미들웨어나 다른 곳에서 처리하도록 함
      // 현재 호스트가 localhost인 경우 (Cognito 콜백 후)
      // const currentHost = window.location.host;
      // const isLocalhost = currentHost.includes('localhost');
      
      // callbackUrl이 완전한 URL인 경우 (워크스페이스 직접 접속 후 로그인)
      // if (callbackUrl.startsWith('http://') || callbackUrl.startsWith('https://')) {
      //   console.log('🔄 완전한 URL로 리디렉션:', callbackUrl);
      //   window.location.href = callbackUrl;
      //   return;
      // }
      
      // 워크스페이스 정보가 있으면 해당 서브도메인으로 리다이렉트
      if (session.workspace?.subdomain) {

        console.log("📋 session.workspace:", session.workspace);
        
        const subdomain = session.workspace.subdomain;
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
          <p className="text-gray-600">프로젝트 관리를 쉽게</p>
        </div>

        <div className="space-y-4">
          <Button onClick={login} disabled={isLoading} className="w-full" size="lg">
            {isLoading ? '로그인 중...' : 'AWS Cognito로 로그인'}
          </Button>
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>로그인 버튼을 클릭하면 AWS Cognito 인증 페이지로 이동합니다.</p>
        </div>
      </Card>
    </div>
  );
}

export default ClientLogin;


