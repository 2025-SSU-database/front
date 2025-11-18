import { useQuery } from '@tanstack/react-query'
import { WorkspaceProfile } from '@/types/workspace'
import { useAuth } from '@/hooks/auth/useAuth'
import { getUserWorkspaces } from '@/lib/api/workspace/client'

export const useWorkspaceProfile = () => {
  const { user } = useAuth()

  return useQuery<WorkspaceProfile[]>({
    queryKey: ['workspaces', user?.id],
    queryFn: () => getUserWorkspaces(),
    enabled: !!user?.id && !!user,
  })
}
