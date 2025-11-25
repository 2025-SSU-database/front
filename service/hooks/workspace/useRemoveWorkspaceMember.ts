import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { removeWorkspaceMember } from '@/lib/api/workspace/client';
import { useAuth } from '@/hooks/auth/useAuth';

export const useRemoveWorkspaceMember = (workspaceId: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<void, Error, number>({
    mutationFn: (memberId: number) => removeWorkspaceMember(workspaceId, memberId),
    onSuccess: () => {
      // 멤버 목록 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ['workspace', 'members', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['workspaces', user?.id] });
      toast.success('멤버를 삭제했습니다.');
    },
    onError: (error) => {
      console.error('Failed to remove member:', error);
      toast.error('멤버 삭제에 실패했습니다', {
        description: error.message || '알 수 없는 오류가 발생했습니다',
      });
    },
  });
};

