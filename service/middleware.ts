import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { extractSubdomainFromHost } from '@/lib/utils/host';
import { getRootDomain as getRootDomainFromEnv, getProtocol as getProtocolFromEnv } from '@/lib/utils/env';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isLoginPage = req.nextUrl.pathname === '/login';
    const isLandingPage = req.nextUrl.pathname === '/';
    const currentHost = req.headers.get('host') || '';
    const subdomain = extractSubdomainFromHost(currentHost);
    const currentUrl = req.nextUrl;

    console.log("subdomain", subdomain);
    console.log("currentHost", currentHost);
    console.log("isLandingPage", isLandingPage);
    console.log("isLoginPage", isLoginPage);
    console.log("currentUrl", currentUrl);
    console.log("token", token);
    
    // dev/prod 환경: 실제 인증 로직
    const proto = getProtocolFromEnv();
    const rootDom = getRootDomainFromEnv();
    
    // 서브도메인에서 인증되지 않은 사용자는 루트 도메인 로그인으로 리다이렉트
    // 워크스페이스 직접 접속 시 callbackUrl 설정
    if (subdomain && !token) {
      const returnUrl = encodeURIComponent(`${proto}://${currentHost}${currentUrl.pathname}${currentUrl.search}`);
      const loginUrl = `${proto}://${rootDom}/login?callbackUrl=${returnUrl}`;
      console.log('🔄 루트 도메인 로그인으로 리다이렉트 (워크스페이스 직접 접속):', loginUrl);
      return NextResponse.redirect(loginUrl);
    }
    
    // 토큰 갱신 에러가 있는 경우 루트 도메인 로그인 페이지로 리다이렉트
    if (token?.error === 'RefreshAccessTokenError') {
      const loginUrl = `${proto}://${rootDom}/login`;
      return NextResponse.redirect(loginUrl);
    }

    // 이미 로그인한 사용자가 로그인 페이지 접근 시
    if (isLoginPage && token) {
      // callbackUrl이 있으면 해당 URL로 리다이렉트 (워크스페이스 직접 접속 후 로그인한 경우)
      const callbackUrl = currentUrl.searchParams.get('callbackUrl');
      if (callbackUrl) {
        try {
          const url = new URL(callbackUrl);
          console.log('🔄 callbackUrl로 리다이렉트:', callbackUrl);
          return NextResponse.redirect(callbackUrl);
        } catch (e) {
          console.error('Invalid callbackUrl:', callbackUrl);
        }
      }
      
      // localhost가 아닌 경우에만 워크스페이스 서브도메인으로 리다이렉트
      const isLocalhost = currentHost.includes('localhost');
      const workspace = token.workspace as { id: string; subdomain: string; name?: string } | undefined;
      console.log("workspace", workspace);

      if (workspace?.subdomain && !isLocalhost) {
        console.log("subdomain", workspace.subdomain);
        const targetSubdomain = workspace.subdomain;
        const targetHost = `${targetSubdomain}.${rootDom}`;
        
        // 현재 호스트가 워크스페이스 서브도메인이 아니면 리다이렉트
        if (!currentHost.startsWith(`${targetSubdomain}.`)) {
          const targetUrl = `${proto}://${targetHost}/projects`;
          console.log('🔄 워크스페이스로 리다이렉트 (middleware):', targetUrl);
          return NextResponse.redirect(targetUrl);
        }
      }
      
      // 워크스페이스 정보가 없거나 이미 올바른 도메인이면 프로젝트 페이지로 이동
      return NextResponse.redirect(new URL('/projects', req.url));
    }

    // 랜딩 페이지 접근 시: localhost가 아니고 로그인 상태면 워크스페이스로 리다이렉트
    if (isLandingPage && token && !subdomain) {
      const isLocalhost = currentHost.includes('localhost');
      const workspace = token.workspace as { id: string; subdomain: string; name?: string } | undefined;
      
      if (workspace?.subdomain && !isLocalhost) {
        const targetHost = `${workspace.subdomain}.${rootDom}`;
        const targetUrl = `${proto}://${targetHost}/projects`;

        console.log('🔄 랜딩 페이지에서 워크스페이스로 리다이렉트:', targetUrl);
        
        return NextResponse.redirect(targetUrl);
      }
      
      // localhost인 경우 프로젝트 페이지로 이동
      if (isLocalhost) {
        console.log('🔄 localhost 랜딩 페이지에서 프로젝트 페이지로 리다이렉트');
        return NextResponse.redirect(new URL('/projects', req.url));
      }
    }

    // 서브도메인이 있는 경우 랜딩페이지 접근 금지
    if (isLandingPage && subdomain) {
      console.log('❌ 서브도메인 상태에서 랜딩페이지 접근 시도 - 프로젝트 페이지로 리다이렉트');
      return NextResponse.redirect(new URL('/projects', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // 인증이 필요한지 판단하는 함수
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        const currentHost = req.headers.get('host') || '';
        const subdomain = extractSubdomainFromHost(currentHost);
        
        // 공개 페이지 목록 (루트 도메인만)
        const publicPages = ['/', '/login'];
        const isPublicPage = publicPages.includes(pathname);
        
        // 루트 도메인의 공개 페이지는 토큰 없이도 접근 가능
        if (!subdomain && isPublicPage) {
          return true;
        }
        
        // 서브도메인의 경우, 인증되지 않으면 루트 도메인 로그인으로 리다이렉트
        if (subdomain && !token) {
          return false; // authorized callback에서 false 반환하면 signIn 페이지로 리다이렉트
        }
        
        // 보호된 페이지는 토큰 필요
        return !!token;
      },
    },
    pages: {
      signIn: '/login', // 루트 도메인의 로그인 페이지
    },
  }
);

/**
 * Matcher 설정
 * 
 * 미들웨어가 실행될 경로를 지정합니다.
 * API routes, static files, favicon 등은 제외됩니다.
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (모든 API routes 제외)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images|fonts|robots.txt).*)',
  ],
};

