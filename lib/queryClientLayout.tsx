'use client'

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const client = new QueryClient()

const QueryClientLayout = ({children}: {children: React.ReactNode}) => {
  
  return (
    <QueryClientProvider client={client}>
        {children}
      <ReactQueryDevtools />
    </QueryClientProvider>
  );

};

export default QueryClientLayout;