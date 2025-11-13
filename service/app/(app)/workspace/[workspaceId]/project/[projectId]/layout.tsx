'use client'

import { useParams, usePathname } from "next/navigation"
import Link from "next/link"
import { useMemo } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"

const Layout = ({ children }: { children: React.ReactNode}) => {
  const pathname = usePathname()
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  
  const basePath = `/workspace/${workspaceId}/project/${projectId}`
  
  const tabs = [
    { value: 'project', label: '프로젝트', href: basePath },
    { value: 'backlog', label: '백로그', href: `${basePath}/backlog` },
    { value: 'sprint', label: '스프린트', href: `${basePath}/sprint` },
    { value: 'docs', label: '회의록', href: `${basePath}/docs` },
    { value: 'settings', label: '설정', href: `${basePath}/settings` }
  ]
  
  // 현재 페이지 mode 결정
  const getCurrentMode = () => {
    // 더 구체적인 경로부터 체크 (순서 중요)
    if (pathname.includes('/settings')) return 'settings'
    if (pathname.includes('/docs')) return 'docs'
    if (pathname.includes('/sprint')) return 'sprint'
    if (pathname.includes('/backlog')) return 'backlog'
    // 기본값: 프로젝트 메인 페이지
    return 'project'
  }
  
  const currentTab = useMemo(() => getCurrentMode(), [pathname])

  return (
    <div className="w-full h-full overflow-hidden flex">
      <div className="w-full h-full overflow-hidden">
        <div className="h-full flex flex-col overflow-hidden bg-white">
          {/* 탭 네비게이션 */}
          <div className="flex items-center gap-2 p-3 border-b flex-shrink-0">
            {tabs.map(tab => (
              <Link key={tab.value} href={tab.href}>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                  currentTab === tab.value 
                    ? 'border-gray-300 bg-white' 
                    : 'border-transparent hover:bg-gray-50'
                }`}>
                  <span className="text-sm">{tab.label}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* 콘텐츠 영역 */}
          <ScrollArea className="flex-1 min-h-0">
            <div>
              {children}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

export default Layout