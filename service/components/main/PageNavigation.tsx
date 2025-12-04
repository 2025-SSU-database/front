'use client'

import { useParams, usePathname } from "next/navigation"
import Link from "next/link"
import { useMemo } from "react"

export const PageNavigation = () => {
  const params = useParams<{workspaceId?: string, projectId?: string}>()
  const pathname = usePathname()
  const workspaceId = params.workspaceId
  const projectId = params.projectId

  // 프로젝트 페이지인지 워크스페이스 페이지인지 확인
  const isProjectPage = !!projectId

  const tabs = useMemo(() => {
    if (!workspaceId) return []
    
    if (isProjectPage && projectId) {
      // 프로젝트 페이지 탭
      return [
        { value: 'home', label: '홈', href: `/workspace/${workspaceId}/${projectId}` },
        { value: 'project', label: '프로젝트', href: `/workspace/${workspaceId}/${projectId}/project` },
        { value: 'backlog', label: '백로그', href: `/workspace/${workspaceId}/${projectId}/backlog` },
        { value: 'sprint', label: '스프린트', href: `/workspace/${workspaceId}/${projectId}/sprint` },
        { value: 'docs', label: '회의록', href: `/workspace/${workspaceId}/${projectId}/docs` },
        { value: 'settings', label: '설정', href: `/workspace/${workspaceId}/${projectId}/settings` }
      ]
    } else {
      // 워크스페이스 페이지 탭
      return [
        { value: 'home', label: '홈', href: `/workspace/${workspaceId}` },
        { value: 'settings', label: '설정', href: `/workspace/${workspaceId}/settings` }
      ]
    }
  }, [workspaceId, projectId, isProjectPage])

  const currentTab = useMemo(() => {
    if (!pathname) return 'home'
    
    if (isProjectPage) {
      // 프로젝트 페이지
      if (pathname.includes('/settings')) return 'settings'
      if (pathname.includes('/docs')) return 'docs'
      if (pathname.includes('/sprint')) return 'sprint'
      if (pathname.includes('/backlog')) return 'backlog'
      if (pathname.includes('/project')) return 'project'
      return 'home'
    } else {
      // 워크스페이스 페이지
      if (pathname.includes('/settings')) return 'settings'
      return 'home'
    }
  }, [pathname, isProjectPage])

  if (tabs.length === 0) return null

  return (
    <div className="flex items-center gap-2 p-3 flex-shrink-0">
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
  )
}

