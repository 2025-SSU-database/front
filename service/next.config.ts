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
};

export default nextConfig;
