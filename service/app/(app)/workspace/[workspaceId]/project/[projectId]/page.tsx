'use client'

import { useProjectDetail } from "@/hooks/project"
import { useParams } from "next/navigation"
import { useAppGlobalContext } from "@/context/AppGlobalContext"

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

const formatDateRange = (startDate: string, endDate: string) => {
  return `${formatDate(startDate)}~${formatDate(endDate)}`
}

const Page = () => {
  const { workspaceId, projectId } = useParams<{workspaceId: string, projectId: string}>()
  const { workspaceId: contextWorkspaceId } = useAppGlobalContext()
  const effectiveWorkspaceId = workspaceId || contextWorkspaceId || ''
  const { data: project, isLoading, error } = useProjectDetail(effectiveWorkspaceId, projectId || '')
  
  if(!projectId) return <div>프로젝트를 선택해주세요</div>

  if(isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-muted-foreground">프로젝트 정보를 불러오는 중...</div>
      </div>
    )
  }

  if(error || !project) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-destructive">프로젝트 정보를 불러오는데 실패했습니다.</div>
      </div>
    )
  }

  return (
    <div className="h-full w-full flex flex-col overflow-auto p-6">
      <div className="w-full max-w-[1200px] mx-auto flex flex-col gap-8">
        {/* 프로젝트 헤더 */}
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
            {project.description && (
              <p className="text-muted-foreground text-lg">{project.description}</p>
            )}
          </div>
          
          {/* 프로젝트 정보 카드 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 bg-white">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">프로젝트 기간</h3>
              <p className="text-base font-normal">{formatDateRange(project.startDate, project.endDate)}</p>
            </div>
            
            <div className="border rounded-lg p-4 bg-white">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">생성일</h3>
              <p className="text-base font-normal">{formatDate(project.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* 추가 정보 섹션 */}
        <div className="border-t pt-8">
          <h2 className="text-xl font-semibold mb-4">프로젝트 개요</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">프로젝트 ID</h3>
              <p className="text-base">{project.id}</p>
            </div>
            {project.updatedAt && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">최종 수정일</h3>
                <p className="text-base">{formatDate(project.updatedAt)}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Page