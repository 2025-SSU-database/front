import type { NextAuthOptions } from 'next-auth';
import CognitoProvider from 'next-auth/providers/cognito';
import { storeRefreshToken, getRefreshToken } from '@/lib/redis/client';
import type { JWT } from 'next-auth/jwt';
import { getAppEnv } from '@/lib/utils/env';
import { getUserProfile } from '../api/user/server';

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
    CognitoProvider({
      clientId: process.env.COGNITO_CLIENT_ID!,
      clientSecret: process.env.COGNITO_CLIENT_SECRET!,
      issuer: process.env.COGNITO_ISSUER!,
      checks: ['nonce'], // Cognito nonce 검증 활성화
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
    async jwt({ token, user, account, trigger }) {
      const isProd = getAppEnv() === 'prod';

      console.log('🟢 JWT Callback 호출됨');
      console.log('  - trigger:', trigger);
      console.log('  - hasUser:', !!user);
      console.log('  - hasAccount:', !!account);
      console.log('  - currentToken:', {
        userId: token?.userId,
        hasAccessToken: !!token?.accessToken,
        expiresAt: token?.accessTokenExpires ? new Date(token.accessTokenExpires).toISOString() : null,
      });

      // 초기 로그인 시
      if (account && user) {
        console.log('🆕 초기 로그인 처리 중...');
        
        if (account.refresh_token) {
          try {
            await storeRefreshToken(user.id, account.refresh_token);
            console.log('✅ Refresh Token 저장 완료 (Redis)');
          } catch (error) {
            console.error('❌ Failed to store refresh token in Redis:', error);
          }
        } else if (account.refresh_token) {
          console.log('⚠️ 개발환경에서는 재발급 토큰을 사용하지 않습니다.');
        }

        // TODO: 사용자의 정보 가져오기
        try {
          const userProfile = await getUserProfile(account.access_token);

          if(!userProfile) {
            throw new Error('User profile not found');
          }

          console.log('🔍 User Profile:', userProfile);
          
          // 사용자 프로필이 있는 경우 정상 처리
          // JWT에는 Access Token만 저장
          const newToken: JWT = {
            ...token,
            accessToken: account.access_token,
            accessTokenExpires: account.expires_at! * 1000,
            userId: user.id,
            subdomain: userProfile.subdomain,
            needsSignup: false,
          };
          
          console.log('✅ JWT 토큰 생성 완료:', {
            userId: newToken.userId,
            workspace: newToken.workspace,
            expiresAt: newToken.accessTokenExpires ? new Date(newToken.accessTokenExpires).toISOString() : null,
          });
          
          return newToken;
        } catch (
          // TODO 타입 확인해서 수정하기
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          error: any
        ) {
          // 404 에러인 경우 회원가입이 필요함
          if (error?.code === 'USER_NOT_FOUND' || error?.status === 404) {
            console.log('⚠️ 사용자 프로필을 찾을 수 없음 (404) - 회원가입 필요');
            
            // JWT에 needsSignup 플래그 설정
            const newToken: JWT = {
              ...token,
              accessToken: account.access_token,
              accessTokenExpires: account.expires_at! * 1000,
              userId: user.id,
              needsSignup: true,
            };
            
            console.log('✅ JWT 토큰 생성 완료 (회원가입 필요):', {
              userId: newToken.userId,
              needsSignup: newToken.needsSignup,
              expiresAt: newToken.accessTokenExpires ? new Date(newToken.accessTokenExpires).toISOString() : null,
            });
            
            return newToken;
          }
          // 다른 에러인 경우 throw
          throw error;
        }
      } 

      // Access token이 아직 유효한 경우
      if (token.accessTokenExpires && Date.now() < (token.accessTokenExpires as number)) {
        console.log('✅ Access Token 아직 유효함');
      
        // TODO: 사용자의 정보 가져오기
        try {
          const userProfile = await getUserProfile(token.accessToken);

          if(!userProfile) {
            throw new Error('User profile not found');
          }

          console.log('🔍 User Profile:', userProfile);
          
          // 사용자 프로필이 있는 경우 정상 처리
          // JWT에는 Access Token만 저장
          const newToken: JWT = {
            ...token,
            accessToken: token.accessToken,
            accessTokenExpires: token.accessTokenExpires,
            userId: token.userId,
            subdomain: userProfile.subdomain,
            needsSignup: false,
          };
          
          console.log('✅ JWT 토큰 생성 완료:', {
            userId: newToken.userId,
            workspace: newToken.workspace,
            expiresAt: newToken.accessTokenExpires ? new Date(newToken.accessTokenExpires).toISOString() : null,
          });
          
          return newToken;
        } catch (
          // TODO 타입 확인해서 수정하기 - AxiosError
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          error: any
        ) {
          // 404 에러인 경우 회원가입이 필요함
          if (error?.code === 'USER_NOT_FOUND' || error?.status === 404) {
            console.log('⚠️ 사용자 프로필을 찾을 수 없음 (404) - 회원가입 필요');
            
            // JWT에 needsSignup 플래그 설정
            const newToken: JWT = {
              ...token,
              accessToken: token.accessToken,
              accessTokenExpires: token.accessTokenExpires,
              userId:token.userId,
              needsSignup: true,
            };
            
            console.log('✅ JWT 토큰 생성 완료 (회원가입 필요):', {
              userId: newToken.userId,
              needsSignup: newToken.needsSignup,
              expiresAt: newToken.accessTokenExpires ? new Date(newToken.accessTokenExpires).toISOString() : null,
            });
            
            return newToken;
          }
          // 다른 에러인 경우 throw
          throw error;
        }
      }

      if (token.accessTokenExpires) {
        if (isProd) {
          console.log('🔄 Access token expired, refreshing... (prod)');
        } else {
          console.log('⚠️ 개발 환경에서는 재발급 토큰을 사용하지 않습니다. 다시 로그인해주세요.');
        }
        return refreshAccessToken(token);
      }

      console.log('⚠️ JWT Callback: 토큰 정보 없음');
      return token;
    },
    
    async session({ session, token }) {
      // 가장 먼저 로그 출력 (호출 여부 확인)
      console.log('🔵🔵🔵 Session Callback 호출됨 🔵🔵🔵');
      console.log('  - session:', {
        user: session?.user,
        expires: session?.expires,
      });
      console.log('  - token:', {
        userId: token?.userId,
        workspace: token?.workspace,
        error: token?.error,
        hasAccessToken: !!token?.accessToken,
        tokenKeys: token ? Object.keys(token) : [],
      });

      if (token) {
        // JWT 토큰의 정보를 세션에 매핑
        session.user.id = token.userId as string;
        session.user.subdomain = token.subdomain as string | undefined;
        session.error = token.error as string | undefined;
        session.needsSignup = token.needsSignup as boolean | undefined;
        session.accessToken = token.accessToken as string | undefined;
      } else {
        console.log('⚠️ Session Callback: token이 없습니다');
      }
      
      return session;
    },
    
    // 리디렉션 제어: 로그인 후 리디렉션만 제어
    async redirect({ url, baseUrl }) {
      console.log('🔄 Redirect Callback 호출됨:', { url, baseUrl });
  
      console.log('✅ Redirect Callback: 원래 URL로 진행 (미들웨어가 처리):', url);
      return url;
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
      name: getAppEnv() === 'prod' 
        ? "__Secure-next-auth.session-token" 
        : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        domain: getAppEnv() === 'prod' ? '.zenior.me' : '.zenior.test',
        secure: true,
      },
    },
  },
  
  // Debug 모드 (개발 환경에서만)
  debug: process.env.NODE_ENV === 'development',
  
  // Secret key
  secret: process.env.NEXTAUTH_SECRET,
};

