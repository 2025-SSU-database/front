'use client';

import QueryClientLayout from '@/lib/queryClientLayout';
import { AppGlobalContextProvider } from '@/context/AppGlobalContext';
import { SessionProvider } from 'next-auth/react';

const Providers = ({ children, workspaceId }: { children: React.ReactNode, workspaceId: string }) => {
  return (
    <SessionProvider>
      <QueryClientLayout>
        <AppGlobalContextProvider workspaceId={workspaceId}>
          {children}
        </AppGlobalContextProvider>
      </QueryClientLayout>
    </SessionProvider>
  );
};

export default Providers;