import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getSession } from 'next-auth/react';

/**
 * 클라이언트 사이드에서 사용할 baseURL 결정
 * HTTP API URL인 경우 프록시 경로 사용 (Mixed Content 문제 해결)
 */
function getClientBaseURL(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
  
  // HTTP인 경우 프록시 경로 사용 (브라우저는 같은 도메인으로 요청)
  if (apiUrl.startsWith('http://')) {
    return '/api-proxy';
  }
  
  // HTTPS인 경우 직접 사용
  return apiUrl;
}

/**
 * API Client with Authentication
 * 
 * NextAuth 세션으로 인증을 확인합니다.
 * Access Token은 서버측에서 API route를 통해 추가됩니다.
 */
const apiClient = axios.create({
  baseURL: getClientBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 쿠키를 자동으로 포함
});

// Access Token 캐시 (메모리)
let cachedAccessToken: string | null = null;
let tokenExpiryTime: number = 0;


/**
 * Request Interceptor
 * 
 * 세션을 확인하고 Access Token을 헤더에 추가합니다.
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const session = await getSession();

    console.log('session', session);
    
    if (session && session.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }

    return config;
  },
  (error: AxiosError) => {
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



