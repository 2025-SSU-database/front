import { makeAssistantToolUI } from "@assistant-ui/react"
import { useWorkspaceProfile } from "@/hooks/workspace/useWorkspaceProfile"
import { WorkspaceProfile } from "@/types/workspace"
import { useMemo } from "react"
import { Loader2, Check } from "lucide-react"

interface SelectWorkspaceToolUIProps {
  result?: { workspaceId: string }
  addResult: (result: { workspaceId: string }) => void
}

const SelectWorkspaceToolUI = ({ result, addResult }: SelectWorkspaceToolUIProps) => {
  const { data: workspaces, isLoading } = useWorkspaceProfile()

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

  // 선택 완료 상태
  if (result) {
    const selectedWorkspace = workspaces?.find(w => w.id === result.workspaceId)
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-green-500 p-1">
            <Check className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-green-900">워크스페이스 선택 완료</p>
            {selectedWorkspace && (
              <p className="text-sm text-green-700 mt-1">
                {selectedWorkspace.name} (ID: {selectedWorkspace.id})
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 로딩 상태
  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
          <p className="text-sm text-gray-600">워크스페이스 목록을 불러오는 중...</p>
        </div>
      </div>
    )
  }

  // 워크스페이스가 없는 경우
  if (!workspaces || workspaces.length === 0) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <p className="text-sm text-yellow-800">사용 가능한 워크스페이스가 없습니다.</p>
      </div>
    )
  }

  // 워크스페이스 선택 UI
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-900">워크스페이스를 선택해주세요</h3>
        <p className="text-xs text-gray-500 mt-1">작업할 워크스페이스를 선택하세요</p>
      </div>
      
      <div className="space-y-2">
        {workspaces.map((workspace: WorkspaceProfile) => (
          <button
            key={workspace.id}
            onClick={() => addResult({ workspaceId: workspace.id })}
            className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
              {getInitials(workspace.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {workspace.name}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-gray-500">ID: {workspace.id}</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                  {workspace.role}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export const SelectWorkspaceTool = makeAssistantToolUI<
  { workspaceId: string },
  { workspaceId: string }
>({
  toolName: "request_workspace_selection",
  render: SelectWorkspaceToolUI
})