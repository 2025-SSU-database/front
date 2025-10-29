import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

/**
 * NextAuth Middleware
 * 
 * 보호된 라우트에 대한 인증을 자동으로 체크합니다.
 * 인증되지 않은 사용자는 로그인 페이지로 리다이렉트됩니다.
 */
export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isLoginPage = req.nextUrl.pathname === '/login';
    
    // 토큰 갱신 에러가 있는 경우 로그인 페이지로 리다이렉트
    if (token?.error === 'RefreshAccessTokenError') {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // 이미 로그인한 사용자가 로그인 페이지 접근 시 프로젝트 페이지로 리다이렉트
    if (isLoginPage && token) {
      return NextResponse.redirect(new URL('/projects', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // 인증이 필요한지 판단하는 함수
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        
        // 공개 페이지 목록
        const publicPages = ['/', '/login'];
        const isPublicPage = publicPages.includes(pathname);
        
        // 공개 페이지는 토큰 없이도 접근 가능
        if (isPublicPage) {
          return true;
        }
        
        // 보호된 페이지는 토큰 필요
        return !!token;
      },
    },
    pages: {
      signIn: '/login',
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

