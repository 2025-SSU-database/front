'use client';

import { SessionProvider } from 'next-auth/react';
import QueryClientLayout from '@/lib/queryClientLayout';

/**
 * Providers Component
 * 
 * 앱 전체에 필요한 Provider들을 포함합니다:
 * - SessionProvider: NextAuth 세션 관리
 * - QueryClientLayout: React Query 클라이언트
 */
const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <SessionProvider>
      <QueryClientLayout>
        {children}
      </QueryClientLayout>
    </SessionProvider>
  );
};

export default Providers;