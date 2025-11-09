'use client'

import { useParams, usePathname } from "next/navigation"
import Link from "next/link"
import { useMemo } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Home } from "lucide-react"

const Layout = ({ children }: { children: React.ReactNode}) => {
  const pathname = usePathname()
  const { projectId } = useParams<{projectId: string}>()
  
  const tabs = [
    { value: 'home', label: 'Home', href: `/projects/${projectId}`, icon: Home },
    { value: 'project', label: '프로젝트', href: `/projects/${projectId}/project` },
    { value: 'backlog', label: '백로그', href: `/projects/${projectId}/backlog` },
    { value: 'sprint', label: '스프린트', href: `/projects/${projectId}/sprint` },
    { value: 'docs', label: '회의록', href: `/projects/${projectId}/docs` },
  ]
  
  // 현재 페이지 mode 결정
  const getCurrentMode = () => {
    let currentMode = "home"

    if (pathname === `/projects/${projectId}`) currentMode = 'home'
    else {
      if (pathname.includes('/project')) currentMode = 'project'
      if (pathname.includes('/backlog')) currentMode = 'backlog'
      if (pathname.includes('/sprint')) currentMode = 'sprint'
      if (pathname.includes('/docs')) currentMode = 'docs'
      if (pathname.includes('/settings')) currentMode = 'settings'
    }

    return currentMode
  }
  
  const currentTab = useMemo(() => getCurrentMode(), [pathname])

  return (
    <div className="w-full h-full overflow-hidden flex">
      <div className="w-full h-full overflow-hidden">
        <div className="h-full flex flex-col overflow-hidden bg-white">
          {/* 탭 네비게이션 */}
          <div className="flex justify-center items-center gap-2 p-3 border-b flex-shrink-0">
            {tabs.map(tab => (
              <Link key={tab.value} href={tab.href}>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                  currentTab === tab.value 
                    ? 'border-gray-300 bg-white' 
                    : 'border-transparent hover:bg-gray-50'
                }`}>
                  {tab.icon && <tab.icon className="w-4 h-4" />}
                  <span className="text-sm">{tab.label}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* 콘텐츠 영역 */}
          <ScrollArea className="flex-1 min-h-0">
            <div className="p-6">
              {children}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

export default Layout