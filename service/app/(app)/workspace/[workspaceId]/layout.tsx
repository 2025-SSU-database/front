'use client'

import { PageNavigation } from "@/components/main/PageNavigation"

const Layout = ({ children }: { children: React.ReactNode}) => {

  return (
    <div className="flex flex-col h-screen w-full">
      <div className="w-full flex-1 overflow-hidden">
        <div className="h-full flex flex-col overflow-hidden bg-white">
          <PageNavigation />
          <div className="flex-1 min-h-0 overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Layout