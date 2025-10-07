'use client'

import { GlobalNavigation } from "@/components/main/globalNavigation"
import { ProjectList } from "@/components/main/project/projectList"
import { ProjectView } from "@/components/main/project/projectView"
import { Sidebar } from "@/components/main/sidebar"
import { useAppGlobalContext } from "@/context/AppGlobalContext"

const LandingPage = () => {

  const { orgID} = useAppGlobalContext()
  
  return (
    <div className="flex flex-col">
      <GlobalNavigation/>
      

      <div className="w-full flex flex-row">
        
        <Sidebar/>

        <ProjectView/>
      </div>
    </div>
  )
}

export default LandingPage