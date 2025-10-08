'use client'

import { GlobalNavigation } from "@/components/main/globalNavigation"
import { Sidebar } from "@/components/main/sidebar"
import { ProjectList } from "@/components/project/projectList"

const Layout = ({ children }: { children: React.ReactNode}) => {
  return (
    <div className="flex flex-col">
      <GlobalNavigation/>
      <div className="w-full flex flex-row">
        
        <Sidebar/>

        <div className="flex flex-row flex-1">
          <ProjectList/>
          {children}
        </div>
      </div>
    </div>
  )
}
export default Layout