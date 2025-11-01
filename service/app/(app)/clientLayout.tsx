'use client'

import { GlobalNavigation } from "@/components/main/globalNavigation"
import { useParams } from "next/navigation"
import Providers from "./providers"

const ClientLayout = ({ children, orgID }: { children: React.ReactNode, orgID: string | null }) => {
  const { projectId } = useParams<{projectId: string}>()

  if(!orgID) return <div>잘못된 접근입니다.</div>

  return (
    <Providers orgID={orgID}>
      <GlobalNavigation 
        projectId={projectId} 
        projectName={projectId ? `${projectId}` : undefined}
      />  
      {children}
    </Providers>
  )
}

export default ClientLayout