import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getSession } from 'next-auth/react';

/**
 * API Client with Authentication
 * 
 * NextAuth 세션으로 인증을 확인합니다.
 * Access Token은 서버측에서 API route를 통해 추가됩니다.
 */
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 쿠키를 자동으로 포함
});

/**
 * Request Interceptor
 * 
 * 세션이 있는지 확인만 합니다.
 * 실제 토큰은 백엔드 API route에서 처리합니다.
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // 클라이언트 사이드에서 세션 확인
    if (typeof window !== 'undefined') {
      const session = await getSession();
      
      if (!session) {
        // 세션이 없으면 로그인 페이지로 리다이렉트
        window.location.href = '/login';
        return Promise.reject(new Error('Not authenticated'));
      }
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * 
 * 에러 응답을 처리하고, 401 에러 시 로그인 페이지로 리다이렉트합니다.
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // 인증 실패
      console.error('Unauthorized - Authentication required');
      
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;

/**
 * 서버 사이드에서 사용할 API Client
 * 
 * 서버 컴포넌트에서는 이 함수를 사용하여 토큰을 직접 전달합니다.
 * 
 * @example
 * ```tsx
 * import { getAccessToken } from '@/lib/auth/server';
 * import { createServerApiClient } from '@/lib/api/client';
 * 
 * export default async function Page() {
 *   const accessToken = await getAccessToken();
 *   const apiClient = createServerApiClient(accessToken);
 *   const { data } = await apiClient.get('/api/projects');
 *   return <div>{data}</div>;
 * }
 * ```
 */
export function createServerApiClient(accessToken?: string) {
  const serverClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
  });
  
  return serverClient;
}



