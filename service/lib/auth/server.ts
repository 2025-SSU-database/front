import { getServerSession } from 'next-auth';
import { authOptions } from './auth.config';
import { getToken } from 'next-auth/jwt';
import { cookies } from 'next/headers';
import type { NextApiRequest } from 'next';

/**
 * 서버 컴포넌트에서 세션 가져오기
 * 
 * @example
 * ```tsx
 * export default async function Page() {
 *   const session = await getSession();
 *   if (!session) redirect('/login');
 *   return <div>Hello {session.user.email}</div>;
 * }
 * ```
 */
export async function getSession() {
  return await getServerSession(authOptions);
}

/**
 * 서버 컴포넌트에서 Access Token 가져오기
 * 
 * ⚠️ 주의: 이 함수는 서버 측에서만 사용하세요!
 * Access Token은 클라이언트에 노출되면 안 됩니다.
 * 
 * @example
 * ```tsx
 * export default async function Page() {
 *   const accessToken = await getAccessToken();
 *   if (!accessToken) redirect('/login');
 *   
 *   // API 요청에 사용
 *   const response = await fetch('https://api.example.com/data', {
 *     headers: {
 *       Authorization: `Bearer ${accessToken}`
 *     }
 *   });
 * }
 * ```
 */
export async function getAccessToken() {
  const cookieStore = await cookies();
  const req = {
    headers: {
      cookie: cookieStore.toString(),
    },
  } as unknown as NextApiRequest;
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });
  
  return token?.accessToken as string | undefined;
}

/**
 * 서버 컴포넌트에서 JWT 토큰 전체 가져오기
 * 
 * @example
 * ```tsx
 * export default async function Page() {
 *   const token = await getJWT();
 *   console.log('Token expires at:', token?.accessTokenExpires);
 * }
 * ```
 */
export async function getJWT() {
  const cookieStore = await cookies();
  const req = {
    headers: {
      cookie: cookieStore.toString(),
    },
  } as unknown as NextApiRequest;
  return await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });
}

