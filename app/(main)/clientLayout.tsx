'use client'

import { AppGlobalContextProvider } from "@/context/AppGlobalContext"

const ClientLayout = ({ children, orgID }: { children: React.ReactNode, orgID: string | null }) => {

  if(!orgID) return <div>no org id</div>

  return (
    <AppGlobalContextProvider orgID={orgID}>
      {children}
    </AppGlobalContextProvider>
  )
}

export default ClientLayout