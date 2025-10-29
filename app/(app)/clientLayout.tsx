'use client'

import { GlobalNavigation } from "@/components/main/globalNavigation"
import { AppGlobalContextProvider } from "@/context/AppGlobalContext"
import { useParams } from "next/navigation"

const ClientLayout = ({ children, orgID }: { children: React.ReactNode, orgID: string | null }) => {
  const { projectId } = useParams<{projectId: string}>()

  if(!orgID) return <div>no org id</div>

  return (
    <AppGlobalContextProvider orgID={orgID}>
      <GlobalNavigation 
        projectId={projectId} 
        projectName={projectId ? `${projectId}` : undefined}
      />  
      {children}
    </AppGlobalContextProvider>
  )
}

export default ClientLayout