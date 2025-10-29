import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth/auth.config';

/**
 * NextAuth.js API Route Handler
 * 
 * 이 파일은 다음 경로들을 자동으로 처리합니다:
 * - /api/auth/signin
 * - /api/auth/signout
 * - /api/auth/callback
 * - /api/auth/session
 * - /api/auth/providers
 * - /api/auth/csrf
 */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

