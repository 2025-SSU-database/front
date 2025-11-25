import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  InvitationAcceptRequest,
  InvitationAcceptResponse,
} from '@/types/invitation';
import { acceptInvitation } from '@/lib/api/invitation/client';
import { useAuth } from '@/hooks/auth/useAuth';
import { useRouter } from 'next/navigation';

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const router = useRouter();

  return useMutation<InvitationAcceptResponse, Error, InvitationAcceptRequest>({
    mutationFn: acceptInvitation,
    onSuccess: (data, variables) => {
      // 워크스페이스 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['workspaces', user?.id] });
      toast.success('초대를 수락했습니다.');
      
      // 초대 정보를 다시 조회하여 워크스페이스 ID를 얻고 해당 워크스페이스로 이동
      // verify API를 호출하여 workspaceId를 얻을 수 있음
      queryClient.invalidateQueries({ queryKey: ['invitation', 'verify', variables.code] });
    },
    onError: (error) => {
      console.error('Failed to accept invitation:', error);
      toast.error('초대 수락에 실패했습니다', {
        description: error.message || '알 수 없는 오류가 발생했습니다',
      });
    },
  });
};


