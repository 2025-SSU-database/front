import { makeAssistantToolUI } from "@assistant-ui/react"
import { useProjects } from "@/hooks/project"
import { Project } from "@/types/project"
import { useMemo } from "react"
import { Loader2, Check, Calendar } from "lucide-react"

interface SelectProjectToolUIProps {
  args: { workspaceId: string }
  result?: { workspaceId: string, projectId: string }
  addResult: (result: { workspaceId: string, projectId: string }) => void
}

const SelectProjectToolUI = ({ args, result, addResult }: SelectProjectToolUIProps) => {
  const { projects } = useProjects(args.workspaceId)

  const getInitials = useMemo(
    () => (name: string): string => {
      const words = name.trim().split(/\s+/)
      if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase()
      }
      return words
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase()
    }, 
    []
  )

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  // 선택 완료 상태
  if (result) {
    const selectedProject = projects.data?.find((p: Project) => p.id.toString() === result.projectId)
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-green-500 p-1">
            <Check className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-green-900">프로젝트 선택 완료</p>
            {selectedProject && (
              <p className="text-sm text-green-700 mt-1">
                {selectedProject.name} (ID: {selectedProject.id})
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 로딩 상태
  if (projects.isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
          <p className="text-sm text-gray-600">프로젝트 목록을 불러오는 중...</p>
        </div>
      </div>
    )
  }

  // 프로젝트가 없는 경우
  if (!projects.data || projects.data.length === 0) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <p className="text-sm text-yellow-800">사용 가능한 프로젝트가 없습니다.</p>
      </div>
    )
  }

  // 프로젝트 선택 UI
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-900">프로젝트를 선택해주세요</h3>
        <p className="text-xs text-gray-500 mt-1">작업할 프로젝트를 선택하세요</p>
      </div>
      
      <div className="space-y-2">
        {projects.data.map((project: Project) => (
          <button
            key={project.id}
            onClick={() => addResult({ workspaceId: args.workspaceId, projectId: project.id.toString() })}
            className="w-full flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-lg bg-purple-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
              {getInitials(project.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {project.name}
              </p>
              {project.description && (
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                  {project.description}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1.5">
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <Calendar className="h-3 w-3" />
                  {formatDate(project.startDate)} ~ {formatDate(project.endDate)}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                  ID: {project.id}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export const SelectProjectTool = makeAssistantToolUI<
  { workspaceId: string },
  { workspaceId: string, projectId: string }
>({
  toolName: "request_project_selection",
  render: SelectProjectToolUI
})