'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/auth/useAuth';
import { useVerifyInvitation, useAcceptInvitation } from '@/hooks/invitation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function ClientInvitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  
  const { data: verifyData, isLoading: isVerifyLoading, error: verifyError } = useVerifyInvitation(code);
  const acceptInvitationMutation = useAcceptInvitation();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [shouldCheckAuth, setShouldCheckAuth] = useState(false);

  // verifyData가 있고 userExists가 true인 경우에만 useAuth 사용
  const { isLoading: isAuthLoading, isAuthenticated, session } = useAuth();

  // 초대 정보 확인 후 처리
  useEffect(() => {
    if (!verifyData || isVerifyLoading || isProcessing) return;

    // 이미 멤버인 경우
    if (verifyData.isAlreadyMember) {
      // 워크스페이스로 이동
      router.push(`/workspace/${verifyData.workspaceId}`);
      return;
    }

    // 회원이 아닌 경우 회원가입 페이지로 리다이렉트
    if (!verifyData.userExists) {
      // 회원가입 페이지로 이동 (초대 코드를 쿼리 파라미터로 전달)
      router.push(`/signup?inviteCode=${code}`);
      return;
    }

    // 회원인 경우에만 인증 상태 확인 필요
    if (verifyData.userExists) {
      setShouldCheckAuth(true);
    }
  }, [verifyData, isVerifyLoading, code, router, isProcessing]);

  // 회원인 경우 로그인 확인
  useEffect(() => {
    if (!shouldCheckAuth || !verifyData || isAuthLoading || isProcessing) return;

    // 회원인 경우 로그인 확인
    if (!isAuthenticated) {
      // 로그인 페이지로 이동 (초대 코드를 쿼리 파라미터로 전달)
      router.push(`/login?callbackUrl=/invite?code=${code}`);
      return;
    }

    // 로그인된 회원이고 이메일이 일치하는지 확인
    if (session?.user?.email && session.user.email.toLowerCase() !== verifyData.email.toLowerCase()) {
      // 이메일이 일치하지 않으면 에러 표시 (이미 렌더링 로직에서 처리됨)
      return;
    }
  }, [shouldCheckAuth, verifyData, isAuthLoading, isAuthenticated, session, code, router, isProcessing]);

  // 초대 수락 처리
  const handleAcceptInvitation = async () => {
    if (!code) return;

    setIsProcessing(true);
    try {
      await acceptInvitationMutation.mutateAsync({ code });
      // 성공 시 워크스페이스로 이동
      if (verifyData) {
        router.push(`/workspace/${verifyData.workspaceId}`);
      }
    } catch (error) {
      console.error('Failed to accept invitation:', error);
      // 에러는 mutation의 onError에서 처리됨
    } finally {
      setIsProcessing(false);
    }
  };

  // 로딩 중
  if (isVerifyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
            <p style={{ color: '#4b5563' }}>초대 정보를 확인하는 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  // 초대 코드가 없거나 에러가 발생한 경우
  if (!code || verifyError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>초대 오류</h1>
            <p style={{ color: '#4b5563' }}>
              {!code
                ? '초대 코드가 제공되지 않았습니다.'
                : '초대 코드가 유효하지 않거나 만료되었습니다.'}
            </p>
            <Button onClick={() => router.push('/login')} className="w-full">
              로그인 페이지로 이동
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 초대 정보가 없는 경우
  if (!verifyData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
            <p style={{ color: '#4b5563' }}>초대 정보를 불러오는 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  // 이미 멤버인 경우
  if (verifyData.isAlreadyMember) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>이미 멤버입니다</h1>
            <p style={{ color: '#4b5563' }}>
              이미 {verifyData.workspaceName} 워크스페이스의 멤버입니다.
            </p>
            <Button onClick={() => router.push(`/workspace/${verifyData.workspaceId}`)} className="w-full">
              워크스페이스로 이동
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 회원이 아닌 경우 - 이미 useEffect에서 리다이렉트 처리됨
  if (!verifyData.userExists) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
            <p style={{ color: '#4b5563' }}>회원가입 페이지로 이동 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  // 회원인 경우 - 인증 상태 확인 중
  if (shouldCheckAuth && isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
            <p style={{ color: '#4b5563' }}>인증 상태를 확인하는 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  // 이메일이 일치하지 않는 경우
  if (shouldCheckAuth && isAuthenticated && session?.user?.email && session.user.email.toLowerCase() !== verifyData.email.toLowerCase()) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>이메일 불일치</h1>
            <p style={{ color: '#4b5563' }}>
              초대받은 이메일({verifyData.email})과 로그인한 계정의 이메일이 일치하지 않습니다.
            </p>
            <Button onClick={() => router.push('/login')} className="w-full">
              다시 로그인
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 로그인된 회원이고 이메일이 일치하는 경우 - 초대 수락 버튼 표시
  if (shouldCheckAuth && isAuthenticated && session?.user?.email && session.user.email.toLowerCase() === verifyData.email.toLowerCase()) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold" style={{ color: '#111827' }}>워크스페이스 초대</h1>
            <div className="space-y-2">
              <p style={{ color: '#4b5563' }}>
                <strong>{verifyData.inviterName}</strong>님이{' '}
                <strong>{verifyData.workspaceName}</strong> 워크스페이스로 초대했습니다.
              </p>
              <p className='text-sm text-gray-500'>
                초대를 수락하시겠습니까?
              </p>
            </div>
            <Button
              onClick={handleAcceptInvitation}
              disabled={isProcessing || acceptInvitationMutation.isPending}
              className="w-full text-sm text-gray-500"
              size="lg"
            >
              {isProcessing || acceptInvitationMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  처리 중...
                </>
              ) : (
                '초대 수락'
              )}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 기본 로딩 상태
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
      <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
          <p style={{ color: '#4b5563' }}>처리 중...</p>
        </div>
      </Card>
    </div>
  );
}

