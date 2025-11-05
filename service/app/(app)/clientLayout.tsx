'use client'

import { GlobalNavigation } from "@/components/main/globalNavigation"
import { useParams } from "next/navigation"
import Providers from "./providers"
import { isDevEnv } from "@/lib/utils/env"

const ClientLayout = ({ children, workspaceId }: { children: React.ReactNode, workspaceId: string | null }) => {
  const { projectId } = useParams<{projectId: string}>()

  if(!workspaceId && !isDevEnv()) return <div>잘못된 접근입니다.</div>

  return (
    <Providers workspaceId={workspaceId ?? 'workspace'}>
      <GlobalNavigation 
        projectId={projectId} 
      />  
      {children}
    </Providers>
  )
}

export default ClientLayout