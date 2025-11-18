'use client';

import QueryClientLayout from '@/lib/queryClientLayout';
import { AppGlobalContextProvider } from '@/context/AppGlobalContext';
import { ChatContextProvider } from '@/context/ChatContext';
import { SessionProvider } from 'next-auth/react';

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <SessionProvider>
      <QueryClientLayout>
        <AppGlobalContextProvider>
          <ChatContextProvider>
            {children}
          </ChatContextProvider>
        </AppGlobalContextProvider>
      </QueryClientLayout>
    </SessionProvider>
  );
};

export default Providers;