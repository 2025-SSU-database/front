'use client'

import { useEffect } from "react"
import { useParams, usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChatInput } from "@/components/ui/chat-input"

const Layout = ({ children }: { children: React.ReactNode}) => {
  const pathname = usePathname()
  const { projectId } = useParams<{projectId: string}>()
  
  const tabs = [
    { value: 'home', label: 'Home', href: `/projects/${projectId}` },
    { value: 'project', label: 'Project', href: `/projects/${projectId}/project` },
    { value: 'backlog', label: 'Backlog', href: `/projects/${projectId}/backlog` },
    { value: 'sprint', label: 'Sprint', href: `/projects/${projectId}/sprint` },
    { value: 'docs', label: 'Docs', href: `/projects/${projectId}/docs` },
    { value: 'settings', label: 'Settings', href: `/projects/${projectId}/settings` },
  ]
  
  // 현재 페이지 mode 결정
  const getCurrentMode = () => {
    if (pathname === `/projects/${projectId}`) return 'home'
    if (pathname.includes('/project')) return 'project'
    if (pathname.includes('/backlog')) return 'backlog'
    if (pathname.includes('/sprint')) return 'sprint'
    if (pathname.includes('/docs')) return 'docs'
    return 'home'
  }
  
  const currentTab = getCurrentMode() // TODO 작동 안함
  const isHome = pathname === `/projects/${projectId}`

  return (
    <div className="w-full h-full flex flex-col relative">
      <div className="flex justify-center">
        <Tabs value={currentTab}> 
          <TabsList className="bg-transparent">
            {tabs.map(tab => (
              <Link key={tab.value} href={tab.href}>
                <TabsTrigger value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              </Link>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <div className="flex-1 pb-20">
        {children}
      </div>
      
      {/* 항상 하단에 고정된 ChatInput */}
      <div className="fixed bottom-0 left-0 right-0 flex justify-center pb-10">
        <ChatInput 
          mode={currentTab as 'home' | 'project' | 'backlog' | 'sprint' | 'docs'}
          projectId={projectId}
        />
      </div>
    </div>
  )
}

export default Layout