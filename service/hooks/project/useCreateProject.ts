import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Project, ProjectCreatePayload } from "@/types/project"
import { createProject } from "@/lib/api/project/client"
import { useAppGlobalContext } from "@/context/AppGlobalContext"

export const useCreateProject = () => {
  const { selectedWorkspaceID } = useAppGlobalContext()
  const queryClient = useQueryClient()

  return useMutation<Project, Error, ProjectCreatePayload>({
    mutationFn: (payload) => {
      if (!selectedWorkspaceID) {
        throw new Error('selectedWorkspaceID is not set')
      }
      return createProject(selectedWorkspaceID, payload)
    },
    onSuccess: () => {
      // 프로젝트 리스트 캐시 무효화하여 자동 리프레시
      if (selectedWorkspaceID) {
        queryClient.invalidateQueries({ queryKey: ['projects', selectedWorkspaceID] })
      }
      toast.success("프로젝트가 생성되었습니다")
    },
    onError: (error) => {
      console.error('Failed to create project:', error)
      toast.error("프로젝트 생성에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      })
    },
  })
}

