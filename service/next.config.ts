import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  // 개발 환경에서 서브도메인 간 리소스 공유 허용
  ...(process.env.NODE_ENV === 'development' && {
    allowedDevOrigins: [
      '*.zenior.test:3000',
      'zenior.test:3000',
      'localhost:3000',
    ]
  }),
  // API 프록시 설정 (Mixed Content 문제 해결)
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
    // API URL이 HTTP인 경우에만 프록시 사용
    if (apiUrl.startsWith('http://')) {
      return [
        {
          source: '/api-proxy/:path*',
          destination: `${apiUrl}/:path*`,
        },
      ];
    }
    
    return [];
  },
};

export default nextConfig;
