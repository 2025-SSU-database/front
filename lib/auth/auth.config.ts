import type { NextAuthOptions } from 'next-auth';
import CognitoProvider from 'next-auth/providers/cognito';
import { storeRefreshToken, getRefreshToken, deleteRefreshToken } from '@/lib/redis/client';

/**
 * Refresh Access Token using Cognito Refresh Token from Redis
 */
async function refreshAccessToken(token: any) {
  try {
    // Redis에서 Refresh Token 가져오기
    const refreshToken = await getRefreshToken(token.userId);
    
    if (!refreshToken) {
      throw new Error('No refresh token found in Redis');
    }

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
      await storeRefreshToken(token.userId, refreshedTokens.refresh_token);
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      error: undefined,
    };
  } catch (error) {
    console.error('Error refreshing access token:', error);
    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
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
     * - 로그인 시 Refresh Token을 Redis에 저장
     * - JWT에는 Access Token만 저장 (크기 감소!)
     * - 토큰 만료 시 자동 갱신
     */
    async jwt({ token, user, account, trigger }) {
      // 초기 로그인 시
      if (account && user) {
        // Refresh Token은 Redis에 저장
        if (account.refresh_token) {
          await storeRefreshToken(user.id, account.refresh_token);
        }

        // JWT에는 Access Token만 저장 (크기 대폭 감소!)
        return {
          ...token,
          accessToken: account.access_token,
          accessTokenExpires: account.expires_at! * 1000,
          userId: user.id,
          // refreshToken은 저장하지 않음! Redis에 있음
        };
      }

      // Access token이 아직 유효한 경우
      if (Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // 로그아웃 시 Redis에서 Refresh Token 삭제
      // NextAuth v4 jwt callback의 trigger 타입은 'signIn' | 'signUp' | 'update' | undefined 이므로
      // 'signOut' 비교는 항상 false가 되어 실행되지 않으므로 삭제 또는 비활성화 필요
      // 로그아웃 처리는 session callback 또는 별도의 로직에서 수행해야 함

      // Access token 만료 시 갱신 (Redis에서 Refresh Token 사용)
      console.log('Access token expired, refreshing from Redis...');
      return refreshAccessToken(token);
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
  
  // Debug 모드 (개발 환경에서만)
  debug: process.env.NODE_ENV === 'development',
  
  // Secret key
  secret: process.env.NEXTAUTH_SECRET,
};

