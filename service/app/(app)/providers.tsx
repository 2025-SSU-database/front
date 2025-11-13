'use client';

import QueryClientLayout from '@/lib/queryClientLayout';
import { AppGlobalContextProvider } from '@/context/AppGlobalContext';
import { SessionProvider } from 'next-auth/react';

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <SessionProvider>
      <QueryClientLayout>
        <AppGlobalContextProvider>
          {children}
        </AppGlobalContextProvider>
      </QueryClientLayout>
    </SessionProvider>
  );
};

export default Providers;