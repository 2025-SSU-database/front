'use client';

import QueryClientLayout from '@/lib/queryClientLayout';
import { AppGlobalContextProvider } from '@/context/AppGlobalContext';
import { SessionProvider } from 'next-auth/react';

const Providers = ({ children, orgID }: { children: React.ReactNode, orgID: string }) => {
  return (
    <SessionProvider>
      <QueryClientLayout>
        <AppGlobalContextProvider orgID={orgID}>
          {children}
        </AppGlobalContextProvider>
      </QueryClientLayout>
    </SessionProvider>
  );
};

export default Providers;