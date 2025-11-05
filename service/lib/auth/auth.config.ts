import type { NextAuthOptions } from 'next-auth';
import CognitoProvider from 'next-auth/providers/cognito';
import CredentialsProvider from 'next-auth/providers/credentials';
import { storeRefreshToken, getRefreshToken } from '@/lib/redis/client';
import type { JWT } from 'next-auth/jwt';
import type { Organization } from '@/types/organization';
import { isAuthEnabled, getAppEnv } from '@/lib/utils/env';
import { fetchUserWorkspace, getDummyUser, getDummyWorkspace } from './dummy';

/**
 * Refresh Access Token using Cognito Refresh Token from Redis
 */
async function refreshAccessToken(token: JWT) {
  try {
    // Redis에서 Refresh Token 가져오기
    const userId = token.userId;
    if (!userId) {
      throw new Error('No userId in JWT when refreshing access token');
    }
    const refreshToken = await getRefreshToken(userId);
    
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
      await storeRefreshToken(userId, refreshedTokens.refresh_token);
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
    // localhost 환경: 더미 Credentials Provider 사용
    ...(!isAuthEnabled() ? [
      CredentialsProvider({
        id: 'dummy',
        name: 'Dummy',
        credentials: {},
        async authorize() {
          // 더미 사용자 정보 반환
          return getDummyUser();
        },
      }),
    ] : []),
    // dev/prod 환경: Cognito Provider 사용
    ...(isAuthEnabled() ? [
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
    ] : []),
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
     * - localhost 환경에서는 더미 토큰 생성
     */
    async jwt({ token, user, account, trigger }) {
      // localhost 환경: 더미 토큰 생성
      if (!isAuthEnabled()) {
        // 더미 사용자 정보로 토큰 생성 (최초 로그인 시)
        console.log("token", token);
        
        if (!token.userId) {
          const dummyUser = getDummyUser();
          const dummyWorkspace = getDummyWorkspace();

          console.log("dummyUser", dummyUser);
          
          return {
            ...token,
            userId: dummyUser.id,
            workspace: dummyWorkspace,
            // localhost 환경에서는 accessToken이 없음
          };
        }
        
        // 이미 더미 토큰이 있으면 그대로 반환
        return token;
      }

      // dev/prod 환경: 실제 인증 로직
      // 초기 로그인 시
      if (account && user) {
        // Refresh Token은 Redis에 저장
        if (account.refresh_token) {
          await storeRefreshToken(user.id, account.refresh_token);
        }

        // 사용자의 워크스페이스 정보 가져오기
        const workspace = await fetchUserWorkspace(account.access_token);
        
        console.log('Workspace:', workspace);

        // JWT에는 Access Token만 저장 (크기 대폭 감소!)
        return {
          ...token,
          accessToken: account.access_token,
          accessTokenExpires: account.expires_at! * 1000,
          userId: user.id,
          workspace: workspace || getDummyWorkspace(), // fallback to dummy
          // refreshToken은 저장하지 않음! Redis에 있음
        };
      }

      // Access token이 아직 유효한 경우
      if (token.accessTokenExpires && Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // Access token 만료 시 갱신 (Redis에서 Refresh Token 사용)
      if (token.accessTokenExpires) {
        console.log('Access token expired, refreshing from Redis...');
        return refreshAccessToken(token);
      }

      return token;
    },
    
    /**
     * Session Callback
     * - 클라이언트에 전달할 세션 정보 구성
     * - 보안을 위해 민감한 토큰은 클라이언트에 노출하지 않음
     * - localhost 환경에서는 더미 세션 정보 추가
     */
    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId as string;
        session.error = token.error as string | undefined;
        session.workspace = token.workspace as Organization | undefined;
        
        // localhost 환경에서 더미 사용자 정보가 없으면 추가
        if (!isAuthEnabled() && !session.user.email) {
          const dummyUser = getDummyUser();
          session.user.email = dummyUser.email;
          session.user.name = dummyUser.name;
          session.user.image = dummyUser.image;
        }
        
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
  
  // 쿠키 설정 - 모든 서브도메인에서 공유
  cookies: {
    sessionToken: {
      name: `${getAppEnv() === 'prod' ? '__Secure-' : ''}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        // localhost 환경에서는 도메인 설정 없음 (localhost에서만 동작)
        // dev 환경: *.zenior.test
        // prod 환경: *.zenior.me
        ...(getAppEnv() === 'localhost' 
          ? {} 
          : {
              domain: getAppEnv() === 'prod' ? '.zenior.me' : '.zenior.test',
              secure: true, // HTTPS 필수 (dev, prod)
            }
        ),
      },
    },
  },
  
  // Debug 모드 (개발 환경에서만)
  debug: process.env.NODE_ENV === 'development',
  
  // Secret key
  secret: process.env.NEXTAUTH_SECRET,
};

