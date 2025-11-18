import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { extractSubdomainFromHost, protocol, rootDomain } from '@/lib/utils/host';
import { getToken } from 'next-auth/jwt';

export default withAuth(
  async function middleware(req) {
    const token = req.nextauth.token;
    const isLoginPage = req.nextUrl.pathname === '/login';
    const isLandingPage = req.nextUrl.pathname === '/';
    const currentHost = req.headers.get('host') || '';
    const subdomain = extractSubdomainFromHost(currentHost);
    const currentUrl = req.nextUrl;
    
    // 쿠키 확인
    const cookies = req.cookies;
    const sessionCookieName = process.env.NODE_ENV === 'production' 
      ? '__Secure-next-auth.session-token' 
      : 'next-auth.session-token';
    const hasSessionCookie = cookies.has(sessionCookieName);
    
    // withAuth가 토큰을 전달하지 못하는 경우 (서브도메인), getToken으로 직접 읽기
    let effectiveToken = token;
    if (!token) {
      try {
        effectiveToken = await getToken({
          req,
          secret: process.env.NEXTAUTH_SECRET,
          cookieName: sessionCookieName,
        });
      } catch (error) {
        console.error('❌ getToken 에러:', error);
      }
    }

    console.log("🔍 미들웨어 실행:", {
      pathname: currentUrl.pathname,
      subdomain,
      currentHost,
      isLoginPage,
      isLandingPage,
      hasToken: !!token,
      hasEffectiveToken: !!effectiveToken,
      tokenKeys: token ? Object.keys(token) : [],
      effectiveTokenKeys: effectiveToken ? Object.keys(effectiveToken) : [],
      hasSessionCookie,
      sessionCookieName,
      allCookies: Array.from(cookies.getAll()).map(c => c.name),
    });
    
    if(!subdomain) { // 서브 도메인이 없는 경우
      if(effectiveToken) { // 로그인이 된 상태라면 사용자의 워크스페이스로 이동
        console.log('🔄 로그인이 된 상태라면 사용자의 워크스페이스로 이동');
        console.log('🔍 subdomain:', subdomain);
        const targetHost = `${subdomain}.${rootDomain}`;
        const targetUrl = `${protocol}://${targetHost}/workspace`;
        // return NextResponse.redirect(new URL(targetUrl, req.url));

      } else { // 사용자의 워크스페이스가 없다면 워크스페이스 생성 페이지로 이동
        console.log('🔄 로그인이 되지 않은 상태라면 루트 도메인 로그인으로 리다이렉트');
      }
    } else {
      if(effectiveToken) {
        // 워크스페이스에 접속하면 루트로 이동 못함.
        if(currentUrl.pathname === '/') {
          return NextResponse.redirect(new URL('/workspace', req.url));
        }
        
        console.log('🔄 로그인이 된 상태라면 프로젝트 페이지로 이동');
      } else {
        console.log('🔄 로그인이 되지 않은 상태라면 루트 도메인 로그인으로 리다이렉트');
      }
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: async ({ req, token }) => {
        const pathname = req.nextUrl.pathname;
        const currentHost = req.headers.get('host') || '';
        const subdomain = extractSubdomainFromHost(currentHost);
        
        // 쿠키 이름 확인
        const sessionCookieName = process.env.NODE_ENV === 'production' 
          ? '__Secure-next-auth.session-token' 
          : 'next-auth.session-token';
        
        // withAuth가 토큰을 전달하지 못하는 경우 (서브도메인), getToken으로 직접 읽기
        let effectiveToken = token;
        if (!token) {
          try {
            effectiveToken = await getToken({
              req,
              secret: process.env.NEXTAUTH_SECRET,
              cookieName: sessionCookieName,
            });
          } catch (error) {
            console.error('❌ getToken 에러:', error);
          }
        }
        
        console.log('🔐 authorized callback:', {
          pathname,
          subdomain,
          hasToken: !!token,
          hasEffectiveToken: !!effectiveToken,
        });
        
        // 공개 페이지 목록 (루트 도메인만)
        const publicPages = ['/', '/login'];
        const isPublicPage = publicPages.includes(pathname);
        
        // 루트 도메인의 공개 페이지는 토큰 없이도 접근 가능
        if (!subdomain && isPublicPage) {
          return true;
        }
        
        // 서브도메인의 경우, 토큰이 있어야 접근 가능
        if (subdomain && !effectiveToken) {
          return false; // 로그인 페이지로 리다이렉트
        }
        
        // 보호된 페이지는 토큰 필요
        return !!effectiveToken;
      },
    },
    
    pages: {
      signIn: '/login', // 루트 도메인의 로그인 페이지
    },
  }
);

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|images|fonts|robots.txt).*)',
  ],
};

