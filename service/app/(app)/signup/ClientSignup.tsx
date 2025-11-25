'use client';

import { useAuth } from '@/hooks/auth/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { protocol, rootDomain } from '@/lib/utils/host';
import { getSession } from 'next-auth/react';
import { createUser, checkSubdomainAvailability } from '@/lib/api/user/client';

const ClientSignup = () => {
  const { isLoading, isAuthenticated, session } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteCode = searchParams.get('inviteCode');
  const [name, setName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subdomainError, setSubdomainError] = useState<string | null>(null);
  const [isCheckingSubdomain, setIsCheckingSubdomain] = useState(false);
  const [isSubdomainChecked, setIsSubdomainChecked] = useState(false);

  useEffect(() => {
    // 인증되지 않은 경우 로그인 페이지로 리다이렉트
    if (!isLoading && !isAuthenticated) {
      console.log('⚠️ 인증되지 않음 - 로그인 페이지로 리다이렉트');
      router.push('/login');
      return;
    }

    // 이미 회원가입이 완료된 경우 (needsSignup이 false인 경우)
    if (!isLoading && isAuthenticated && session && !session.needsSignup) {
      console.log('✅ 이미 회원가입 완료 - 워크스페이스로 리다이렉트');
      
      // 초대 코드가 있으면 초대 페이지로 리다이렉트
      if (inviteCode) {
        router.push(`/invite?code=${inviteCode}`);
        return;
      }
      
      if (session.user?.subdomain) {
        const subdomain = session.user.subdomain;
        const targetHost = `${subdomain}.${rootDomain}`;
        const targetUrl = `${protocol}://${targetHost}/workspace`;
        window.location.href = targetUrl;
      } else {
        router.push('/workspace');
      }
      return;
    }
  }, [isLoading, isAuthenticated, session, router, inviteCode]);

  // 서브도메인 유효성 검사
  const validateSubdomain = (subdomainToCheck: string): string | null => {
    if (!subdomainToCheck.trim()) {
      return '서브도메인을 입력해주세요.';
    }

    const normalizedSubdomain = subdomainToCheck.trim().toLowerCase();
    const subdomainRegex = /^[a-z0-9-]+$/;
    
    if (!subdomainRegex.test(normalizedSubdomain)) {
      return '서브도메인은 영문자, 숫자, 하이픈만 사용할 수 있습니다.';
    }

    if (normalizedSubdomain.length < 3) {
      return '서브도메인은 3자 이상이어야 합니다.';
    }

    if (normalizedSubdomain.length > 30) {
      return '서브도메인은 30자 이하여야 합니다.';
    }

    return null;
  };

  // 서브도메인 중복 체크
  const handleCheckSubdomain = async () => {
    const validationError = validateSubdomain(subdomain);
    if (validationError) {
      setSubdomainError(validationError);
      setIsSubdomainChecked(false);
      return;
    }

    const normalizedSubdomain = subdomain.trim().toLowerCase();
    setIsCheckingSubdomain(true);
    setSubdomainError(null);
    setIsSubdomainChecked(false);

    try {
      const isAvailable = await checkSubdomainAvailability(normalizedSubdomain);
      if (!isAvailable) {
        setSubdomainError('이미 사용 중인 서브도메인입니다.');
        setIsSubdomainChecked(false);
      } else {
        setSubdomainError(null);
        setIsSubdomainChecked(true);
      }
    } catch (err) {
      console.error('서브도메인 중복 체크 실패:', err);
      setSubdomainError('서브도메인 중복 체크에 실패했습니다.');
      setIsSubdomainChecked(false);
    } finally {
      setIsCheckingSubdomain(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubdomainError(null);

    // 유효성 검사
    if (!name.trim()) {
      setError('이름을 입력해주세요.');
      return;
    }

    if (name.trim().length < 2) {
      setError('이름은 2자 이상이어야 합니다.');
      return;
    }

    // 서브도메인 유효성 검사
    const validationError = validateSubdomain(subdomain);
    if (validationError) {
      setSubdomainError(validationError);
      return;
    }

    // 서브도메인 중복 체크 여부 확인
    if (!isSubdomainChecked) {
      setSubdomainError('서브도메인 중복 체크를 먼저 해주세요.');
      return;
    }

    if (subdomainError) {
      return; // 이미 에러가 있으면 제출하지 않음
    }

    setIsSubmitting(true);
    
    try {

      // 세션에서 이메일 가져오기
      const session = await getSession();
      if (!session || !session.user?.email) {
        throw new Error('세션을 찾을 수 없습니다. 다시 로그인해주세요.');
      }

      // 회원가입 API 호출
      await createUser({
        email: session.user.email,
        name: name.trim(),
        subdomain: subdomain,
      });

      // 회원가입 완료 후 초대 코드가 있으면 초대 페이지로 이동 (세션 새로고침 포함)
      if (inviteCode) {
        // 세션을 새로고침하기 위해 잠시 대기 후 이동
        await new Promise(resolve => setTimeout(resolve, 500));
        // 세션 새로고침을 위해 window.location 사용
        window.location.href = `/invite?code=${inviteCode}`;
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.error('회원가입 실패:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('회원가입에 실패했습니다.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f9fafb' }}>
        <Card className="w-full max-w-md p-8 space-y-6" style={{ backgroundColor: '#ffffff' }}>
          <div className="text-center space-y-4">
            <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin mx-auto" />
            <p style={{ color: '#4b5563' }}>로딩 중...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // useEffect에서 리다이렉트 처리
  }

  return (
    <div className="w-full max-w-md mx-auto min-h-screen flex flex-col justify-center">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold" style={{ color: '#111827' }}>Create Workspace</h1>
      </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" style={{ color: '#111827' }}>이름</Label>
            <Input
              id="name"
              type="text"
              placeholder="이름을 입력하세요 (2자 이상)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isSubmitting}
              style={{ backgroundColor: '#ffffff', color: '#111827', borderColor: '#d1d5db' }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="subdomain" style={{ color: '#111827' }}>서브도메인</Label>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Input
                  id="subdomain"
                  type="text"
                  placeholder="서브도메인 (영문자, 숫자, 하이픈)"
                  value={subdomain}
                  onChange={(e) => {
                    // 소문자와 하이픈, 숫자만 허용
                    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                    setSubdomain(value);
                    setSubdomainError(null);
                    setIsSubdomainChecked(false); // 입력이 변경되면 체크 상태 초기화
                  }}
                  required
                  disabled={isSubmitting || isCheckingSubdomain}
                  className={subdomainError ? 'border-red-500' : isSubdomainChecked ? 'border-green-500' : ''}
                  style={{ 
                    backgroundColor: '#ffffff', 
                    color: '#111827', 
                    borderColor: subdomainError ? '#ef4444' : isSubdomainChecked ? '#22c55e' : '#d1d5db' 
                  }}
                />
                <span className="text-sm whitespace-nowrap" style={{ color: '#6b7280' }}>
                  .{rootDomain}
                </span>
                <Button
                  type="button"
                  onClick={handleCheckSubdomain}
                  disabled={!subdomain.trim() || isCheckingSubdomain || isSubmitting}
                  size="sm"
                  variant="outline"
                >
                  {isCheckingSubdomain ? '체크 중...' : '중복 체크'}
                </Button>
              </div>
              {isCheckingSubdomain && (
                <p className="text-xs" style={{ color: '#6b7280' }}>서브도메인 중복 체크 중...</p>
              )}
              {subdomainError && (
                <p className="text-xs" style={{ color: '#dc2626' }}>{subdomainError}</p>
              )}
              {isSubdomainChecked && !subdomainError && (
                <p className="text-xs" style={{ color: '#16a34a' }}>✓ 사용 가능한 서브도메인입니다.</p>
              )}
              {!subdomainError && subdomain.trim() && !isCheckingSubdomain && !isSubdomainChecked && (
                <p className="text-xs" style={{ color: '#6b7280' }}>
                  워크스페이스 URL: {protocol}://{subdomain.toLowerCase()}.{rootDomain}
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="text-sm p-3 rounded" style={{ color: '#dc2626', backgroundColor: '#fef2f2' }}>
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            disabled={
              isSubmitting || 
              !name.trim() || 
              !subdomain.trim() || 
              !!subdomainError ||
              !isSubdomainChecked
            } 
            className="w-full" 
            size="lg"
          >
            {isSubmitting ? '처리 중...' : '회원가입 완료'}
          </Button>
        </form>
    </div>
  );
};

export default ClientSignup;

