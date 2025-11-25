import apiClient from '../client';
import {
  InvitationSendRequest,
  InvitationSendResponse,
  InvitationVerifyResponse,
  InvitationAcceptRequest,
  InvitationAcceptResponse,
} from '@/types/invitation';

/**
 * 클라이언트 사이드에서 사용할 Invitation API
 * 
 * NextAuth 세션을 통해 인증을 처리합니다.
 */

/**
 * 워크스페이스 초대 전송
 * 
 * @param request 초대 전송 요청 (이메일, 워크스페이스 ID)
 * @returns 초대 코드 및 메시지
 */
export const sendInvitation = async (
  request: InvitationSendRequest
): Promise<InvitationSendResponse> => {
  const response = await apiClient.post<InvitationSendResponse>(
    '/api/invitations/send',
    request
  );
  return response.data;
};

/**
 * 초대 코드 검증
 * 
 * @param code 초대 코드
 * @returns 초대 정보 (이메일, 워크스페이스 정보, 사용자 존재 여부 등)
 */
export const verifyInvitation = async (
  code: string
): Promise<InvitationVerifyResponse> => {
  const response = await apiClient.get<InvitationVerifyResponse>(
    '/api/invitations/verify',
    {
      params: { code },
    }
  );
  return response.data;
};

/**
 * 초대 수락
 * 
 * @param request 초대 수락 요청 (초대 코드)
 * @returns 성공 메시지
 */
export const acceptInvitation = async (
  request: InvitationAcceptRequest
): Promise<InvitationAcceptResponse> => {
  const response = await apiClient.post<InvitationAcceptResponse>(
    '/api/invitations/accept',
    request
  );
  return response.data;
};


