import { useQuery } from '@tanstack/react-query';
import { WorkspaceMember } from '@/types/workspace';
import { getWorkspaceMembers } from '@/lib/api/workspace/client';

export const useWorkspaceMembers = (workspaceId: string | null) => {
  return useQuery<WorkspaceMember[], Error>({
    queryKey: ['workspace', 'members', workspaceId],
    queryFn: () => getWorkspaceMembers(workspaceId!),
    enabled: !!workspaceId,
  });
};

