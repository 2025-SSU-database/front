import { useQuery } from '@tanstack/react-query';
import { InvitationVerifyResponse } from '@/types/invitation';
import { verifyInvitation } from '@/lib/api/invitation/client';

export const useVerifyInvitation = (code: string | null) => {
  return useQuery<InvitationVerifyResponse, Error>({
    queryKey: ['invitation', 'verify', code],
    queryFn: () => verifyInvitation(code!),
    enabled: !!code, // code가 있을 때만 실행
    retry: false, // 초대 코드가 유효하지 않으면 재시도하지 않음
  });
};


