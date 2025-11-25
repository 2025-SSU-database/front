'use client'

import { usePathname } from 'next/navigation'
import ClientLayout from './clientLayout'
import { extractSubdomainFromHost } from '@/lib/utils/host'
import { isDevEnv } from '@/lib/utils/env'

const AppLayoutWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()
  
  // login, signup, invite는 서브도메인 체크 없이 바로 렌더링
  const isAuthPage = pathname?.startsWith('/login') || 
                     pathname?.startsWith('/signup') || 
                     pathname?.startsWith('/invite')

  if (isAuthPage) {
    return <>{children}</>
  }

  // 나머지 페이지는 ClientLayout 사용 (서브도메인 체크 포함)
  const host = typeof window !== 'undefined' ? window.location.host : ''
  const subdomain = extractSubdomainFromHost(host)

  return (
    <ClientLayout workspaceId={subdomain}>
      {children}
    </ClientLayout>
  )
}

export default AppLayoutWrapper

