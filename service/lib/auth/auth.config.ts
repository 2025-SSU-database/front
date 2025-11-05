import type { NextAuthOptions } from 'next-auth';
import CognitoProvider from 'next-auth/providers/cognito';
import { storeRefreshToken, getRefreshToken } from '@/lib/redis/client';
import type { JWT } from 'next-auth/jwt';
import type { Organization } from '@/types/organization';
import { getAppEnv, getProtocol } from '@/lib/utils/env';
import { fetchUserWorkspace, getDummyWorkspace } from './dummy';

/**
 * Refresh Access Token using Cognito Refresh Token from Redis
 * prod 환경에서만 사용
 */
async function refreshAccessToken(token: JWT) {
  // dev 환경에서는 토큰 갱신 사용 안함 - 재로그인 필요
  if (getAppEnv() === 'dev') {
    console.log('⚠️ Token expired in dev environment - re-login required');
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }

  try {
    // Redis에서 Refresh Token 가져오기 (prod 환경)
    const userId = token.userId;
    if (!userId) {
      throw new Error('No userId in JWT when refreshing access token');
    }
    const refreshToken = await getRefreshToken(userId);
    
    if (!refreshToken) {
      throw new Error('No refresh token found in Redis');
    }

    console.log('🔄 Refreshing access token from Redis (prod)...');

    // OAuth token endpoint는 Cognito Domain 사용
    const url = `${process.env.COGNITO_DOMAIN}/oauth2/token`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.COGNITO_CLIENT_ID!,
        client_secret: process.env.COGNITO_CLIENT_SECRET!,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    // 새로운 Refresh Token이 있으면 Redis 업데이트
    if (refreshedTokens.refresh_token) {
      await storeRefreshToken(userId, refreshedTokens.refresh_token);
    }

    console.log('✅ Access token refreshed successfully');

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      error: undefined,
    };
  } catch (error) {
    console.error('❌ Error refreshing access token:', error);
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    // 모든 환경에서 Cognito Provider 사용
    CognitoProvider({
      clientId: process.env.COGNITO_CLIENT_ID!,
      clientSecret: process.env.COGNITO_CLIENT_SECRET!,
      issuer: process.env.COGNITO_ISSUER!,
      authorization: {
        params: {
          scope: 'openid email',
        },
      },
    }),
  ],
  
  // Custom pages
  pages: {
    signIn: '/login',
    signOut: '/logout',
    error: '/auth/error',
  },
  
  callbacks: {
    /**
     * JWT Callback
     * - dev: Access Token만 사용 (만료 시 재로그인)
     * - prod: Refresh Token을 Redis에 저장하고 자동 갱신
     */
    async jwt({ token, user, account, trigger }) {
      const isProd = getAppEnv() === 'prod';

      // 초기 로그인 시
      if (account && user) {
        // prod 환경: Refresh Token을 Redis에 저장
        if (account.refresh_token && isProd) {
          try {
            await storeRefreshToken(user.id, account.refresh_token);
            console.log('✅ Refresh token stored in Redis (prod)');
          } catch (error) {
            console.error('❌ Failed to store refresh token in Redis:', error);
          }
        } else if (account.refresh_token) {
          console.log('⚠️ Refresh token not stored - dev environment (re-login on expiry)');
        }

        // 사용자의 워크스페이스 정보 가져오기
        const workspace = await fetchUserWorkspace(account.access_token);
        
        console.log('Workspace:', workspace);

        // JWT에는 Access Token만 저장
        return {
          ...token,
          accessToken: account.access_token,
          accessTokenExpires: account.expires_at! * 1000,
          userId: user.id,
          workspace: workspace || getDummyWorkspace(), // fallback to dummy
        };
      }

      // Access token이 아직 유효한 경우
      if (token.accessTokenExpires && Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // Access token 만료 시
      // prod: Redis에서 Refresh Token 가져와서 자동 갱신
      // dev: 재로그인 필요 (에러 반환)
      if (token.accessTokenExpires) {
        if (isProd) {
          console.log('🔄 Access token expired, refreshing... (prod)');
        } else {
          console.log('⚠️ Access token expired - re-login required (dev)');
        }
        return refreshAccessToken(token);
      }

      return token;
    },
    
    /**
     * Session Callback
     * - 클라이언트에 전달할 세션 정보 구성
     * - 보안을 위해 민감한 토큰은 클라이언트에 노출하지 않음
     */
    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId as string;
        session.error = token.error as string | undefined;
        session.workspace = token.workspace as Organization | undefined;
        
        // accessToken은 클라이언트에 노출하지 않음
        // 필요시 서버 컴포넌트에서 getServerSession()으로 접근
      }
      
      return session;
    },
  },
  
  // Session 전략
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30일
  },
  
  // JWT 옵션 (큰 토큰 처리)
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30일
  },
  
  // 쿠키 설정
  cookies: {
    sessionToken: {
      name: `${getAppEnv() === 'prod' ? '__Secure-' : ''}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        // 쿠키 도메인 설정
        // localhost: 도메인 설정 안함 (서브도메인 사용 안함)
        // prod 환경: .zenior.me (HTTPS, *.zenior.me 서브도메인 공유)
        domain: getAppEnv() === 'prod' ? '.zenior.me' : undefined,
        // prod 환경에서만 secure (HTTPS)
        secure: getProtocol() === 'https',
      },
    },
  },
  
  // Debug 모드 (개발 환경에서만)
  debug: process.env.NODE_ENV === 'development',
  
  // Secret key
  secret: process.env.NEXTAUTH_SECRET,
};

