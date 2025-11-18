import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { WorkspaceProfile, CreateWorkspacePayload } from '@/types/workspace';
import { createWorkspace } from '@/lib/api/workspace/client';
import { useAuth } from '@/hooks/auth/useAuth';

export const useCreateWorkspace = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<WorkspaceProfile, Error, CreateWorkspacePayload>({
    mutationFn: createWorkspace,
    onSuccess: () => {
      // 워크스페이스 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['workspaces', user?.id] });
      toast.success("워크스페이스가 생성되었습니다");
    },
    onError: (error) => {
      console.error('Failed to create workspace:', error);
      toast.error("워크스페이스 생성에 실패했습니다", {
        description: error.message || "알 수 없는 오류가 발생했습니다"
      });
    },
  });
};

