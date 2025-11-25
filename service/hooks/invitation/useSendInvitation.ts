import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  InvitationSendRequest,
  InvitationSendResponse,
} from '@/types/invitation';
import { sendInvitation } from '@/lib/api/invitation/client';
import { useAuth } from '@/hooks/auth/useAuth';

export const useSendInvitation = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation<InvitationSendResponse, Error, InvitationSendRequest>({
    mutationFn: sendInvitation,
    onSuccess: (data) => {
      // 워크스페이스 리스트 캐시 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['workspaces', user?.id] });
      toast.success('초대가 전송되었습니다.');
    },
    onError: (error) => {
      console.error('Failed to send invitation:', error);
      toast.error('초대 전송에 실패했습니다', {
        description: error.message || '알 수 없는 오류가 발생했습니다',
      });
    },
  });
};


